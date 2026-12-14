// Motor de tienda MAZ (plantilla). Cada tienda pone su propio HTML/CSS; este archivo solo maneja datos y comportamiento.
// Seguridad: todo se escribe con textContent / atributos (nunca innerHTML); el carrito guardado se valida contra el catálogo.
//
// Lo que tiene que tener el HTML:
//   <body data-tienda="t1" data-wa="5491100000000" data-nombre="Nombre de la tienda">
//   #grilla + <template id="tpl-producto">  → tarjetas. Campos: [data-campo="nombre|marca|tipo|ml|genero|nota|precio|cuotas|img"]
//   [data-accion="agregar|ver"] dentro de la tarjeta. Opcional: [data-filtro="Femenino|Valentino|todos…"], #buscar, #orden, #resultados
//   #carrito (aside) con #carrito-items + <template id="tpl-item">, #carrito-total, #carrito-pedir, [data-contador]
//   [data-accion="abrir-carrito|cerrar-carrito"], <dialog id="ficha"> con [data-campo] y [data-accion="agregar"]
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cfg = document.body.dataset;
  const CLAVE = "carrito-" + (cfg.tienda || "demo");
  const porId = new Map(PRODUCTOS.map((p) => [String(p.id), p]));
  const plata = (n) => "$ " + Math.round(n).toLocaleString("es-AR");
  const estado = { filtro: "todos", texto: "", orden: "destacados" };

  // Carrito: { id: cantidad } validado (solo ids del catálogo, 1 a 20 unidades)
  let carrito = {};
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) || "{}");
    for (const [id, c] of Object.entries(guardado)) {
      const n = parseInt(c, 10);
      if (porId.has(id) && n > 0) carrito[id] = Math.min(n, 20);
    }
  } catch { carrito = {}; }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(carrito)); } catch {} };

  function llenar(nodo, p) {
    $$("[data-campo]", nodo).forEach((el) => {
      const c = el.dataset.campo;
      if (c === "img") { el.src = p.img; el.alt = p.marca + " " + p.nombre; }
      else if (c === "precio") el.textContent = plata(p.precio);
      else if (c === "cuotas") el.textContent = "3 cuotas sin interés de " + plata(p.precio / 3);
      else if (c === "transferencia") el.textContent = plata(p.precio * 0.9) + " por transferencia";
      else el.textContent = p[c] ?? "";
    });
    $$("[data-accion]", nodo).forEach((b) => { b.dataset.id = p.id; });
    if (nodo.dataset) nodo.dataset.id = p.id;
  }

  function lista() {
    const t = estado.texto;
    let l = PRODUCTOS.filter((p) => estado.filtro === "todos" || [p.genero, p.marca, p.tipo].includes(estado.filtro))
      .filter((p) => !t || (p.marca + " " + p.nombre + " " + p.tipo).toLowerCase().includes(t));
    if (estado.orden === "menor") l = [...l].sort((a, b) => a.precio - b.precio);
    if (estado.orden === "mayor") l = [...l].sort((a, b) => b.precio - a.precio);
    if (estado.orden === "nombre") l = [...l].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    return l;
  }

  function pintarGrilla() {
    const g = $("#grilla"), tpl = $("#tpl-producto");
    if (!g || !tpl) return;
    const max = parseInt(g.dataset.max || "0", 10);
    let l = lista();
    if (max) l = l.slice(0, max);
    g.replaceChildren(...l.map((p) => { const n = tpl.content.firstElementChild.cloneNode(true); llenar(n, p); return n; }));
    const r = $("#resultados");
    if (r) r.textContent = l.length === 1 ? "1 producto" : l.length + " productos";
    const v = $("#vacio");
    if (v) v.hidden = l.length > 0;
  }

  function pintarCarrito() {
    const items = Object.entries(carrito);
    const cant = items.reduce((s, [, c]) => s + c, 0);
    const total = items.reduce((s, [id, c]) => s + porId.get(id).precio * c, 0);
    $$("[data-contador]").forEach((el) => { el.textContent = cant; el.hidden = cant === 0; });
    const cont = $("#carrito-items"), tpl = $("#tpl-item");
    if (cont && tpl) {
      cont.replaceChildren(...items.map(([id, c]) => {
        const n = tpl.content.firstElementChild.cloneNode(true); llenar(n, porId.get(id));
        const q = $("[data-cant]", n); if (q) q.textContent = c;
        return n;
      }));
    }
    const tot = $("#carrito-total"); if (tot) tot.textContent = plata(total);
    const vacio = $("#carrito-vacio"); if (vacio) vacio.hidden = cant > 0;
    const pedir = $("#carrito-pedir");
    if (pedir) {
      pedir.hidden = cant === 0;
      const renglones = items.map(([id, c]) => { const p = porId.get(id); const m = p.marca && p.marca !== cfg.nombre ? p.marca + " " : ""; return `• ${c} × ${m}${p.nombre} ${p.ml} (${plata(p.precio * c)})`; });
      const texto = `Hola ${cfg.nombre || ""}! Quiero hacer este pedido:\n${renglones.join("\n")}\nTotal: ${plata(total)}`;
      pedir.href = "https://wa.me/" + encodeURIComponent(cfg.wa || "") + "?text=" + encodeURIComponent(texto);
    }
  }

  function cambiar(id, delta) {
    const n = (carrito[id] || 0) + delta;
    if (n <= 0) delete carrito[id]; else carrito[id] = Math.min(n, 20);
    guardar(); pintarCarrito();
  }

  function avisar(texto) {
    let t = $("#aviso-tienda");
    if (!t) { t = document.createElement("div"); t.id = "aviso-tienda"; t.setAttribute("role", "status"); document.body.append(t); }
    t.textContent = texto; t.classList.add("ver");
    clearTimeout(avisar.t); avisar.t = setTimeout(() => t.classList.remove("ver"), 1800);
  }

  document.addEventListener("click", (e) => {
    const f = e.target.closest("[data-filtro]");
    if (f) {
      estado.filtro = f.dataset.filtro;
      $$("[data-filtro]").forEach((b) => b.classList.toggle("activo", b.dataset.filtro === estado.filtro));
      pintarGrilla(); return;
    }
    const b = e.target.closest("[data-accion]");
    if (!b) return;
    const id = b.dataset.id, accion = b.dataset.accion;
    if (accion === "agregar" && porId.has(id)) {
      cambiar(id, 1); avisar("Agregado: " + porId.get(id).nombre);
      const d = $("#ficha"); if (d && d.open) d.close();
    } else if (accion === "ver" && porId.has(id)) {
      e.preventDefault(); const d = $("#ficha"); if (d) { llenar(d, porId.get(id)); d.showModal(); }
    } else if (accion === "sumar") cambiar(id, 1);
    else if (accion === "restar") cambiar(id, -1);
    else if (accion === "quitar") cambiar(id, -(carrito[id] || 0));
    else if (accion === "abrir-carrito") document.body.classList.add("con-carrito");
    else if (accion === "cerrar-carrito") document.body.classList.remove("con-carrito");
    else if (accion === "cerrar-ficha") $("#ficha")?.close();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.body.classList.remove("con-carrito"); });
  $("#ficha")?.addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  $("#buscar")?.addEventListener("input", (e) => { estado.texto = e.target.value.trim().toLowerCase().slice(0, 60); pintarGrilla(); });
  $("#orden")?.addEventListener("change", (e) => { estado.orden = e.target.value; pintarGrilla(); });

  pintarGrilla(); pintarCarrito();
})();

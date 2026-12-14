// Casa Lino (demo Studio malu): muebles y deco. Sin dependencias.
(() => {
  "use strict";
  const R = window.RUBROS;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const foto = (n) => `fotos/${n}.webp`;
  const poco = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Condiciones de pago por rubro (demo)
  const PAGO = {
    tec: { cuotas: 0, transf: 0, nota: "Pagás al recibir" },
    bel: { cuotas: 3, transf: 10 }, bic: { cuotas: 6, transf: 10 },
    caf: { cuotas: 3, transf: 10 }, dec: { cuotas: 12, transf: 15 }
  };

  let clave, d, carrito = [], slide = 0, timer = null, comp = [];

  const plata = (n) => {
    const v = Math.round(n).toLocaleString("es-AR");
    return d.moneda === "USD" ? `USD ${v}` : `$ ${v}`;
  };
  const precioVar = (p, i) => p.precio * (1 + 0.18 * i); // cada variante "más grande" suma 18%

  function lineaPago(total) {
    const p = PAGO[clave];
    if (!p.cuotas) return `<small>${p.nota}</small>`;
    return `<small><span class="transf">${plata(total * (1 - p.transf / 100))} con transferencia</span></small>
            <small>${p.cuotas} cuotas sin interés de ${plata(total / p.cuotas)}</small>`;
  }

  // ---------- Rubro ----------
  function elegirRubro(k, animar) {
    if (!R[k]) k = "dec";
    const aplicar = () => {
      clave = k; d = R[k]; carrito = []; slide = 0; carru = 0; comp = [d.productos[0].id, d.productos[1].id];
      const st = document.documentElement.style;
      st.setProperty("--acento", d.color); st.setProperty("--tinta", d.tinta); st.setProperty("--fondo", d.fondo);
      document.body.dataset.tema = k;
      if (d.fuentes) $("#fuentes").href = `https://fonts.googleapis.com/css2?${d.fuentes}&display=swap`;
      
      
      render();
    };
    if (animar && !poco) {
      document.body.classList.add("cambiando");
      setTimeout(() => { aplicar(); requestAnimationFrame(() => document.body.classList.remove("cambiando")); }, 250);
    } else aplicar();
  }

  function render() {
    $("#marca").innerHTML = `<i aria-hidden="true"></i>${esc(d.marca)}<small>${esc(d.lema)}</small>`;
    $("#nav-plan").textContent = d.plan.corto;
    const txtWa = encodeURIComponent(`Hola ${d.marca}! Tengo una consulta.`);
    $("#wa").href = `https://wa.me/?text=${txtWa}`;
    renderHero(); renderCinta(); renderBento(); renderGrilla(); renderConfig(); renderPlan(); renderComp(); renderRedes(); renderFaq(); renderPie(); renderCarrito();
    observar();
  }

  // ---------- Hero ----------
  function renderHero() {
    $("#hero-etq").textContent = `${d.marca} · ${d.lema}`;
    $("#hero-puntos").innerHTML = d.hero.map((_, i) =>
      `<button type="button" role="tab" aria-label="Diapositiva ${i + 1}" aria-selected="${i === slide}" data-s="${i}"></button>`).join("");
    $("#hero-collage").innerHTML = "";
    pintarSlide(false);
    arrancar();
  }
  function pintarSlide(animar) {
    const s = d.hero[slide], hero = $(".hero");
    const poner = () => {
      // Resalta la última línea del título con el color del rubro
      const partes = s.titulo.split("<br>");
      $("#hero-titulo").innerHTML = partes.map((p, i) => i === partes.length - 1 ? `<em>${esc(p)}</em>` : esc(p)).join("<br>");
      $("#hero-bajada").textContent = s.bajada;
      hero.classList.remove("cambia");
    };
    if (animar && !poco) { hero.classList.add("cambia"); setTimeout(poner, 300); } else poner();

    const col = $("#hero-collage");
    const viejas = [...col.querySelectorAll("figure")];
    s.fotos.forEach((f, i) => {
      const fig = document.createElement("figure");
      fig.className = `f${i} ${animar ? "sale" : "entra"}`;
      fig.style.zIndex = 2 + i;
      fig.innerHTML = `<img src="${foto(f)}" alt="" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
      col.appendChild(fig);
      if (animar) requestAnimationFrame(() => requestAnimationFrame(() => {
        setTimeout(() => fig.classList.replace("sale", "entra"), i * 70);
      }));
    });
    viejas.forEach((v) => setTimeout(() => v.remove(), animar ? 1100 : 0));
    if (!col.querySelector(".hero-sello")) {
      const p = d.productos[0];
      col.insertAdjacentHTML("beforeend", `<div class="hero-sello">${esc(p.sello)} · <b>${esc(p.nombre)}</b></div>`);
    }
    $("#hero-puntos").querySelectorAll("button").forEach((b, i) => {
      b.setAttribute("aria-selected", i === slide);
      b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";
    });
  }
  function irA(i) { slide = (i + d.hero.length) % d.hero.length; pintarSlide(true); arrancar(); }
  function arrancar() { clearInterval(timer); if (!poco) timer = setInterval(() => irA(slide + 1), 6000); }

  // ---------- Cinta ----------
  function renderCinta() {
    const items = d.beneficios.map((b) => `<span>${esc(b)}</span>`).join("");
    const copia = d.beneficios.map((b) => `<span aria-hidden="true">${esc(b)}</span>`).join("");
    $("#cinta").innerHTML = items + copia;
  }

  // ---------- Catálogo: abanico + carrusel 3D + tarjeta que gira + fichas ----------
  let carru = 0;
  const desde = (c) => c.desde ? `Desde ${plata(c.desde)}` : "Gratis";
  const fichaHTML = (p) => Object.entries(p.specs).filter(([, v]) => v !== "—")
    .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
  function renderBento() {
    $("#cat-nota").textContent = `Todo ${d.lema}, con stock real y envío a todo el país.`;
    const [c0, c1, c2, c3] = d.categorias;
    const [p0, p1, p2, p3] = d.productos;
    const minimo = Math.min(...d.productos.map((p) => p.precio));
    const tile = (c, i) => `
      <a class="tile t${i}" href="#destacados" aria-label="${esc(c.nombre)}, ${desde(c)}">
        <span class="tile-lbl">${esc(c.nombre)}</span>
        <span class="tile-word" aria-hidden="true">${esc(c.palabra)}</span>
        <span class="tile-glow" aria-hidden="true"></span>
        <img src="${foto(c.img)}" alt="" loading="lazy">
        <span class="tile-cta">${desde(c)} <span aria-hidden="true">→</span></span>
      </a>`;
    // Fotos del carrusel: productos + categorías, sin repetir
    const slides = [...new Map([...d.productos, ...d.categorias.map((c) => ({ nombre: c.nombre, img: c.img }))]
      .map((x) => [x.img, x])).values()].slice(0, 6);
    carru = Math.min(carru, slides.length - 1);
    const vueltas = [p2.img, c3.img, p3.img, p2.img]; // fotos que suben en la tarjeta que gira
    $("#bento").innerHTML = `
      <div class="cat-nuevo revela">
        <div class="cat-nuevo-txt">
          <span class="fondo-word" aria-hidden="true">Nuevo</span>
          <h3>Descubrí<br>lo nuevo.</h3>
          <p>${esc(d.hero[0].bajada)}</p>
          <div class="hero-acc"><a class="btn btn-osc" href="#destacados">Ver catálogo <span aria-hidden="true">→</span></a><span class="pill">Desde ${plata(minimo)}</span></div>
        </div>
        <div class="abanico">${[c0, c1, c2].map(tile).join("")}</div>
      </div>
      <div class="cat-fila">
        <div class="cat-carru revela" aria-roledescription="carrusel" aria-label="${esc(d.nombre)}">
          <div class="cc-cab"><div><h3>${esc(c0.nombre)}</h3><p>${esc(d.lema[0].toUpperCase() + d.lema.slice(1))}: lo más pedido.</p></div>
            <div class="chips"><span class="chip">${slides.length} modelos</span><span class="chip chip-osc">${desde(c0)}</span></div></div>
          <div class="cc-escena">${slides.map((x, i) => `<button type="button" class="cc-slide" data-slide="${i}" aria-label="${esc(x.nombre)}"><img src="${foto(x.img)}" alt="" loading="lazy"></button>`).join("")}</div>
          <button type="button" class="cc-flecha cc-izq" data-carru="-1" aria-label="Anterior">‹</button>
          <button type="button" class="cc-flecha cc-der" data-carru="1" aria-label="Siguiente">›</button>
          <p class="cc-pie" aria-live="polite"><b id="cc-nombre"></b> <a href="#destacados">Ver →</a></p>
        </div>
        <div class="cat-flip revela">
          <div class="flip-cab"><span class="tile-lbl">${esc(p2.sello)}</span><h3>${esc(p2.nombre)}</h3></div>
          <div class="flip-escena">
            <div class="flip" id="flip">
              <div class="flip-cara flip-frente">
                <div class="flip-words" aria-hidden="true"><span>${esc(c2.palabra)}</span><span>${esc(c3.palabra)}</span><span>${esc(c1.palabra)}</span></div>
                <div class="flip-pista">${vueltas.concat(vueltas).map((f) => `<img src="${foto(f)}" alt="" loading="lazy">`).join("")}</div>
              </div>
              <dl class="flip-cara flip-dorso"><p class="flip-tit">Ficha técnica</p>${fichaHTML(p2)}</dl>
            </div>
            <button type="button" class="flip-btn" data-flip aria-pressed="false" aria-label="Ver ficha técnica">↻</button>
          </div>
          <a class="tile-cta flip-cta" href="#destacados">Desde ${plata(p2.precio)} <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <div class="cat-fichas revela">
        <div class="cf-cab"><div><h3>${esc(c1.nombre)}</h3><p>Pasá el mouse (o tocá) para ver la ficha.</p></div><span class="chip">${3} modelos</span></div>
        <div class="cf-tiles">${[p0, p1, p3].map((p) => `
          <button type="button" class="ftile" data-ficha aria-pressed="false">
            <span class="tile-lbl">${esc(p.nombre)}</span>
            <img src="${foto(p.img)}" alt="${esc(p.nombre)}" loading="lazy">
            <span class="ftile-cinta" aria-hidden="true"><span>${Array(6).fill(esc(p.nombre.split(" ")[0]) + " · " + esc(p.sello)).join(" · ")} · </span></span>
            <dl class="ftile-ficha"><p class="flip-tit">${esc(p.nombre)} · ficha</p>${fichaHTML(p)}</dl>
          </button>`).join("")}</div>
        <a class="tile-cta" href="#destacados">${desde(c1)} <span aria-hidden="true">→</span></a>
      </div>`;
    moverCarru();
  }
  function moverCarru() {
    const ss = [...document.querySelectorAll(".cc-slide")]; if (!ss.length) return;
    ss.forEach((s, i) => {
      let off = i - carru; const n = ss.length;
      if (off > n / 2) off -= n; if (off < -n / 2) off += n; // vuelta circular
      const a = Math.abs(off);
      s.style.transform = `translateX(${off * 58}%) translateZ(${-a * 120}px) rotateY(${-off * 32}deg)`;
      s.style.zIndex = 10 - a;
      s.classList.toggle("activa", off === 0);
      s.style.opacity = a > 2 ? 0 : "";
      s.tabIndex = off === 0 ? 0 : -1;
    });
    const act = ss[carru];
    $("#cc-nombre").textContent = act.getAttribute("aria-label");
  }

  // ---------- Grilla ----------
  const elegido = {}; // id -> índice de variante
  function renderGrilla(quieto) {
    $("#grilla").innerHTML = d.productos.map((p) => {
      const v = elegido[p.id] || 0, total = precioVar(p, v);
      return `<article class="prod ${quieto ? "" : "revela"}" data-id="${p.id}">
        <div class="prod-img"><img src="${foto(p.img)}" alt="${esc(p.nombre)}" loading="lazy"><span class="sello">${esc(p.sello)}</span></div>
        <div class="prod-cuerpo">
          <h3>${esc(p.nombre)}</h3>
          <div class="colores">${p.colores.map((c) => `<i style="background:${esc(c)}"></i>`).join("")} ${p.colores.length} ${p.colores.length === 1 ? "color" : "colores"}</div>
          <div class="chips" role="group" aria-label="Opciones">${p.variantes.map((x, i) =>
            `<button type="button" class="chip" data-v="${i}" aria-pressed="${i === v}">${esc(x)}</button>`).join("")}</div>
          <div class="precio"><strong>${plata(total)}</strong>${lineaPago(total)}</div>
          <button type="button" class="btn btn-osc btn-lleno" data-agregar>Agregar al pedido</button>
        </div></article>`;
    }).join("");
  }

  // ---------- Configurador ----------
  let cfg = { color: 0, v: 0 };
  function renderConfig() {
    const p = d.productos[0], total = precioVar(p, cfg.v);
    $("#config").innerHTML = `
      <div class="config-foto"><img src="${foto(p.img)}" alt="${esc(p.nombre)}" loading="lazy"><span class="tinte" style="background:${esc(p.colores[cfg.color])}"></span></div>
      <div>
        <p class="etq">${esc(p.sello)}</p>
        <h3>${esc(p.nombre)}</h3>
        <dl class="config-ficha">${Object.entries(p.specs).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        <span class="lbl">Color</span>
        <div class="swatches" role="group" aria-label="Color">${p.colores.map((c, i) =>
          `<button type="button" class="swatch" style="background:${esc(c)}" data-c="${i}" aria-pressed="${i === cfg.color}" aria-label="Color ${i + 1}"></button>`).join("")}</div>
        <span class="lbl">Opción</span>
        <div class="chips" role="group" aria-label="Opción" style="margin-top:6px">${p.variantes.map((x, i) =>
          `<button type="button" class="chip" data-cv="${i}" aria-pressed="${i === cfg.v}">${esc(x)}</button>`).join("")}</div>
        <div class="config-precio"><div><strong>${plata(total)}</strong><br><span>${esc(p.variantes[cfg.v])}</span></div>
          <button type="button" class="btn btn-osc" data-config-agregar>Agregar al pedido</button></div>
      </div>`;
  }

  // ---------- Plan ----------
  const ESTADOS = [["Excelente", 1], ["Bueno", .8], ["Con detalles", .55]];
  let plan = { op: 0, est: 0 };
  function renderPlan() {
    const pl = d.plan;
    $("#plan-caja").innerHTML = `
      <div class="plan-foto"><img src="${foto(pl.img)}" alt="" loading="lazy"></div>
      <div class="plan-txt">
        <p class="etq">${esc(pl.etiqueta)}</p>
        <h2>${esc(pl.titulo)}</h2>
        <p>${esc(pl.texto)}</p>
        <div class="plan-form">
          <label for="plan-op">${esc(pl.campo)}</label>
          <select id="plan-op">${pl.opciones.map(([t], i) => `<option value="${i}" ${i === plan.op ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>
          ${pl.estado ? `<span style="font-size:.8rem;opacity:.75">Estado</span><div class="plan-estado" role="group" aria-label="Estado">${ESTADOS.map(([t], i) =>
            `<button type="button" class="chip" data-est="${i}" aria-pressed="${i === plan.est}">${t}</button>`).join("")}</div>` : ""}
          <div class="plan-res"><span>${pl.estado ? "Te tomamos hasta" : "Precio estimado"}</span><strong id="plan-valor"></strong></div>
        </div>
        <a class="btn btn-osc" id="plan-cta" href="#" target="_blank" rel="noopener noreferrer">${esc(pl.cta)} <span aria-hidden="true">→</span></a>
        <p class="mini" style="color:rgba(255,255,255,.55)">Valor de referencia: se confirma por WhatsApp.</p>
      </div>`;
    calcPlan();
  }
  function calcPlan() {
    const pl = d.plan, [t, base] = pl.opciones[plan.op] || pl.opciones[0];
    const val = base * (pl.estado ? ESTADOS[plan.est][1] : 1);
    $("#plan-valor").textContent = plata(val);
    const msg = `Hola ${d.marca}! Quiero ${pl.cta.toLowerCase()}: ${t}${pl.estado ? ` (estado ${ESTADOS[plan.est][0].toLowerCase()})` : ""}. Valor de referencia ${plata(val)}.`;
    $("#plan-cta").href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }

  // ---------- Comparador ----------
  function renderComp() {
    $("#comp-chips").innerHTML = d.productos.map((p) =>
      `<button type="button" class="chip" data-comp="${p.id}" aria-pressed="${comp.includes(p.id)}">${esc(p.nombre)}</button>`).join("");
    const ps = comp.map((id) => d.productos.find((p) => p.id === id));
    const filas = Object.keys(ps[0].specs);
    $("#comp-tabla").innerHTML = `<table>
      <thead><tr><th scope="row">Modelo</th>${ps.map((p) => `<td><div class="comp-cab"><img src="${foto(p.img)}" alt="" loading="lazy"><div><b>${esc(p.nombre)}</b><small>Desde ${plata(p.precio)}</small></div></div></td>`).join("")}</tr></thead>
      <tbody>${filas.map((f) => `<tr><th scope="row">${esc(f)}</th>${ps.map((p) => `<td>${esc(p.specs[f] || "—")}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>`;
  }

  // ---------- Redes ----------
  function renderRedes() {
    const fs = [...new Set([...d.hero.flatMap((h) => h.fotos), ...d.categorias.map((c) => c.img), ...d.productos.map((p) => p.img)])].slice(0, 6);
    const usuario = "@" + d.marca.toLowerCase().replace(/\s+/g, "") + ".ok";
    $("#redes").innerHTML = `
      <div><p class="etq">Comunidad</p><h2>Seguinos en Instagram</h2>
        <p>Ingresos nuevos, promos por tiempo limitado y lo que pasa en el local, primero por ahí.</p>
        <span class="btn btn-borde" aria-disabled="true">${esc(usuario)}</span></div>
      <div class="redes-fotos">${fs.map((f) => `<img src="${foto(f)}" alt="" loading="lazy">`).join("")}</div>`;
  }

  // ---------- FAQ ----------
  function renderFaq() {
    $("#faq").innerHTML = d.faq.map(([q, a], i) => `
      <details ${i === 0 ? "open" : ""}><summary><span class="n">${String(i + 1).padStart(2, "0")}</span>${esc(q)}<span class="mas" aria-hidden="true">+</span></summary><p>${esc(a)}</p></details>`).join("");
  }

  // ---------- Pie ----------
  function renderPie() {
    const pagos = d.moneda === "USD" ? ["Efectivo", "Transferencia", "USDT"] : ["Mercado Pago", "Visa", "Mastercard", "Transferencia"];
    $("#pie").innerHTML = `<div class="pie-grid">
      <div><h3>${esc(d.marca)}</h3><p>${esc(d.lema[0].toUpperCase() + d.lema.slice(1))} con atención de verdad.</p><div class="pie-pagos">${pagos.map((x) => `<span>${x}</span>`).join("")}</div></div>
      <div><h4>Tienda</h4><ul>${d.categorias.map((c) => `<li>${esc(c.nombre)}</li>`).join("")}</ul></div>
      <div><h4>Ayuda</h4><ul><li>Envíos</li><li>Cambios y devoluciones</li><li>Medios de pago</li><li>Preguntas frecuentes</li></ul></div>
      <div><h4>Contacto</h4><ul><li>WhatsApp</li><li>Instagram</li><li>Lun a sáb · 10 a 19 h</li></ul></div>
    </div>
    <div class="pie-legal"><span>Demo con marcas, productos y precios inventados. Fotos CC0 (StockSnap).</span><span>Hecho por Studio malu</span></div>`;
  }

  // ---------- Carrito ----------
  function agregar(p, v, extra) {
    const key = `${p.id}|${v}|${extra || ""}`;
    const it = carrito.find((x) => x.key === key);
    if (it) it.cant++; else carrito.push({ key, p, v, extra, cant: 1 });
    renderCarrito();
    const n = $("#carrito-n"); n.classList.remove("salta"); void n.offsetWidth; n.classList.add("salta");
    aviso(`Agregado: ${p.nombre}`);
  }
  function renderCarrito() {
    const n = carrito.reduce((a, x) => a + x.cant, 0);
    $("#carrito-n").textContent = n;
    const total = carrito.reduce((a, x) => a + precioVar(x.p, x.v) * x.cant, 0);
    $("#carrito-lista").innerHTML = carrito.length ? carrito.map((x, i) => `
      <li><img src="${foto(x.p.img)}" alt=""><div><b>${esc(x.p.nombre)}</b><small>${esc(x.p.variantes[x.v])}${x.extra ? " · " + esc(x.extra) : ""}</small>
        <div class="cant"><button type="button" data-menos="${i}" aria-label="Quitar uno">−</button><span>${x.cant}</span><button type="button" data-mas="${i}" aria-label="Sumar uno">+</button></div></div>
        <strong>${plata(precioVar(x.p, x.v) * x.cant)}</strong></li>`).join("")
      : `<li class="carrito-vacio">Todavía no agregaste nada.</li>`;
    $("#carrito-total").textContent = carrito.length ? plata(total) : "—";
    const pg = PAGO[clave];
    $("#carrito-transf").textContent = carrito.length ? (pg.transf ? `${plata(total * (1 - pg.transf / 100))} con transferencia (${pg.transf}% off)` : pg.nota) : "";
    const msg = `Hola ${d.marca}! Quiero hacer este pedido:\n` + carrito.map((x) => `• ${x.cant} × ${x.p.nombre} (${x.p.variantes[x.v]}${x.extra ? ", " + x.extra : ""}) — ${plata(precioVar(x.p, x.v) * x.cant)}`).join("\n") + `\nTotal: ${plata(total)}`;
    const btn = $("#carrito-enviar");
    btn.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    btn.toggleAttribute("aria-disabled", !carrito.length);
    btn.style.pointerEvents = carrito.length ? "" : "none"; btn.style.opacity = carrito.length ? "" : ".4";
  }
  let ultimoFoco = null;
  function abrirCarrito(si) {
    const c = $("#carrito"), v = $("#velo");
    if (si) {
      ultimoFoco = document.activeElement;
      v.hidden = false; requestAnimationFrame(() => { v.classList.add("ver"); c.classList.add("ver"); });
      c.setAttribute("aria-hidden", "false"); $("#cerrar-carrito").focus();
    } else {
      v.classList.remove("ver"); c.classList.remove("ver"); c.setAttribute("aria-hidden", "true");
      setTimeout(() => { if (!c.classList.contains("ver")) v.hidden = true; }, 300);
      if (ultimoFoco) ultimoFoco.focus();
    }
  }

  // Aviso: se pausa con el mouse encima o con la pestaña oculta (regla de UI 08/12)
  let tAviso, restante = 0, inicioAviso = 0;
  function correrAviso(ms) { clearTimeout(tAviso); restante = ms; inicioAviso = Date.now(); tAviso = setTimeout(() => $("#aviso").classList.remove("ver"), ms); }
  function pausarAviso() { if (!$("#aviso").classList.contains("ver")) return; clearTimeout(tAviso); restante -= Date.now() - inicioAviso; }
  function aviso(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("ver"); correrAviso(2200); }
  $("#aviso").addEventListener("mouseenter", pausarAviso);
  $("#aviso").addEventListener("mouseleave", () => $("#aviso").classList.contains("ver") && correrAviso(Math.max(restante, 800)));
  document.addEventListener("visibilitychange", () => document.hidden ? pausarAviso() : ($("#aviso").classList.contains("ver") && correrAviso(Math.max(restante, 800))));

  // ---------- Aparición al scrollear ----------
  let io;
  function observar() {
    if (!("IntersectionObserver" in window)) { document.querySelectorAll(".revela").forEach((e) => e.classList.add("ok")); return; }
    io && io.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) {
        const hermanos = [...e.target.parentElement.children];
        e.target.style.transitionDelay = `${Math.min(hermanos.indexOf(e.target), 5) * 60}ms`;
        e.target.classList.add("ok"); io.unobserve(e.target);
      }
    }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".revela:not(.ok)").forEach((e) => io.observe(e));
  }

  // ---------- Eventos (delegados) ----------
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a"); if (!t) return;
    if (t.dataset.r) { if (t.dataset.r !== clave) { elegirRubro(t.dataset.r, true); try { localStorage.setItem("rubro", t.dataset.r); } catch (er) {} } return; }
    if (t.dataset.s) return irA(+t.dataset.s);
    if (t.dataset.slide && arrastro) return;
    if (t.dataset.carru || t.dataset.slide) {
      const n = document.querySelectorAll(".cc-slide").length;
      carru = t.dataset.carru ? (carru + +t.dataset.carru + n) % n : +t.dataset.slide;
      return moverCarru();
    }
    if (t.hasAttribute("data-flip")) { const f = $("#flip"), on = !f.classList.contains("girada");
      f.classList.toggle("girada", on); t.setAttribute("aria-pressed", on); return; }
    if (t.hasAttribute("data-ficha")) { const on = t.getAttribute("aria-pressed") !== "true"; t.setAttribute("aria-pressed", on); return; }
    const card = t.closest(".prod");
    if (card && t.dataset.v) { elegido[card.dataset.id] = +t.dataset.v; renderGrilla(true); return; }
    if (card && t.hasAttribute("data-agregar")) { const p = d.productos.find((x) => x.id === card.dataset.id); return agregar(p, elegido[p.id] || 0); }
    if (t.dataset.c) { cfg.color = +t.dataset.c; const p = d.productos[0];
      $(".config-foto .tinte").style.background = p.colores[cfg.color];
      document.querySelectorAll(".swatch").forEach((s, i) => s.setAttribute("aria-pressed", i === cfg.color)); return; }
    if (t.dataset.cv) { cfg.v = +t.dataset.cv; renderConfig(); return; }
    if (t.hasAttribute("data-config-agregar")) return agregar(d.productos[0], cfg.v, `color ${cfg.color + 1}`);
    if (t.dataset.est) { plan.est = +t.dataset.est; document.querySelectorAll("[data-est]").forEach((b, i) => b.setAttribute("aria-pressed", i === plan.est)); return calcPlan(); }
    if (t.dataset.comp) {
      const id = t.dataset.comp;
      if (comp.includes(id)) { if (comp.length > 1) comp = comp.filter((x) => x !== id); }
      else comp = [comp[comp.length - 1], id].filter(Boolean).slice(-2);
      if (comp.length < 2) comp = [comp[0], d.productos.find((p) => p.id !== comp[0]).id];
      return renderComp();
    }
    if (t.dataset.mas) { carrito[+t.dataset.mas].cant++; return renderCarrito(); }
    if (t.dataset.menos) { const x = carrito[+t.dataset.menos]; x.cant--; if (!x.cant) carrito.splice(+t.dataset.menos, 1); return renderCarrito(); }
    if (t.id === "abrir-carrito") return abrirCarrito(true);
    if (t.id === "cerrar-carrito") return abrirCarrito(false);
  });
  document.addEventListener("change", (e) => { if (e.target.id === "plan-op") { plan.op = +e.target.value; calcPlan(); } });
  $("#velo").addEventListener("click", () => abrirCarrito(false));
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest(".cat-carru") && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      const n = document.querySelectorAll(".cc-slide").length; carru = (carru + (e.key === "ArrowRight" ? 1 : -1) + n) % n; moverCarru();
      const a = document.querySelector(".cc-slide.activa"); a && a.focus(); e.preventDefault(); return;
    } if (e.key === "Escape" && $("#carrito").classList.contains("ver")) abrirCarrito(false); });
  // Deslizar con el dedo en el carrusel 3D
  let x0 = null, arrastro = false;
  document.addEventListener("pointerdown", (e) => { if (e.target.closest(".cc-escena")) x0 = e.clientX; });
  document.addEventListener("pointerup", (e) => {
    if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) < 40) return; arrastro = true; setTimeout(() => (arrastro = false), 0);
    const n = document.querySelectorAll(".cc-slide").length; carru = (carru + (dx < 0 ? 1 : -1) + n) % n; moverCarru();
  });
  const hero = $(".hero");
  hero.addEventListener("mouseenter", () => { clearInterval(timer); hero.classList.add("pausa"); });
  hero.addEventListener("mouseleave", () => { hero.classList.remove("pausa"); arrancar(); });
  document.addEventListener("visibilitychange", () => document.hidden ? clearInterval(timer) : arrancar());

  // Inicio: ?r=bel en la URL, o el último elegido
  let inicial = new URLSearchParams(location.search).get("r");
  if (!R[inicial]) { try { inicial = localStorage.getItem("rubro"); } catch (e) {} }
  elegirRubro("dec", false);
})();

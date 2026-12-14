// PB/estudio (demo): plano al tocar, antes/después y número de referencia.
(() => {
  "use strict";
  // Obras: en celular se toca para ver el plano (en compu alcanza con pasar el mouse)
  document.querySelectorAll(".obra").forEach((o) => o.addEventListener("click", () =>
    o.setAttribute("aria-pressed", o.getAttribute("aria-pressed") !== "true")));

  // Antes / después
  const r = document.getElementById("ba-rango"), ba = document.getElementById("ba");
  const mover = () => ba.style.setProperty("--x", r.value + "%");
  r.addEventListener("input", mover); mover();

  // Número de referencia
  const fmt = (n) => "USD " + Math.round(n / 1000).toLocaleString("es-AR") + " mil";
  const tipo = document.getElementById("tipo"), m2 = document.getElementById("m2");
  const calc = () => {
    const b = tipo.querySelector('[aria-pressed="true"]'), sup = +m2.value, base = +b.dataset.p * sup;
    document.getElementById("m2-v").textContent = sup;
    document.getElementById("estimado").textContent = `${fmt(base * 0.9)} a ${fmt(base * 1.15)}`;
    const msg = `Hola PB! Tengo un proyecto: ${b.textContent.toLowerCase()}, unos ${sup} m². ¿Podemos coordinar una visita?`;
    document.getElementById("enviar").href = "https://wa.me/5491100000000?text=" + encodeURIComponent(msg);
  };
  tipo.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    tipo.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); calc();
  });
  m2.addEventListener("input", calc); calc();

  // Aparición suave al scrollear
  const els = document.querySelectorAll(".cab, .obra, .serv article, .etapas li, .citas blockquote, .ba");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  els.forEach((e) => e.classList.add("rv"));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((e) => io.observe(e));
})();

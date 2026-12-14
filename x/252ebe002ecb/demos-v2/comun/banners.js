// Selector de banners para comparar versiones (solo mientras Matías elige; después se borra y queda la elegida).
// Uso: <section class="hero-v"> con hijos .hb[data-v="a|b|c"]; se elige con ?banner=b o con la pastilla de abajo.
(() => {
  const vs = [...document.querySelectorAll(".hero-v .hb")].map((e) => e.dataset.v);
  if (!vs.length) return;
  const q = new URLSearchParams(location.search).get("banner");
  let v = vs.includes(q) ? q : vs[0];
  const poner = (x) => {
    v = x; document.documentElement.dataset.banner = x;
    document.querySelectorAll(".hero-v .hb").forEach((e) => { e.hidden = e.dataset.v !== x; });
    sel.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === x));
    try { history.replaceState(null, "", "?banner=" + x + location.hash); } catch (e) {}
  };
  const sel = document.createElement("div");
  sel.className = "banner-sel"; sel.setAttribute("role", "group"); sel.setAttribute("aria-label", "Elegir banner");
  sel.innerHTML = "<span>Banner</span>" + vs.map((x) => `<button type="button" data-v="${x}">${x.toUpperCase()}</button>`).join("");
  sel.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) poner(b.dataset.v); });
  document.body.appendChild(sel);
  const st = document.createElement("style");
  st.textContent = `.hero-v .hb[hidden]{display:none!important}
    .banner-sel{position:fixed;left:14px;bottom:14px;z-index:99;display:flex;align-items:center;gap:4px;padding:5px 6px 5px 12px;border-radius:999px;
    background:#111;color:#fff;font:600 12px/1 system-ui,sans-serif;box-shadow:0 10px 30px -10px #000a}
    .banner-sel span{opacity:.6;margin-right:4px;letter-spacing:.08em;text-transform:uppercase;font-size:10px}
    .banner-sel button{width:30px;height:30px;border-radius:50%;border:0;background:transparent;color:#fff;font:inherit;cursor:pointer;transition:transform .16s cubic-bezier(.23,1,.32,1)}
    .banner-sel button:active{transform:scale(.94)}
    .banner-sel button[aria-pressed="true"]{background:#fff;color:#111}
    @media (max-width:700px){.banner-sel{bottom:84px}}`;
  document.head.appendChild(st);
  poner(v);
})();

/* fx2.js — efectos del reel que no necesitan three.js (Canvas 2D, SVG y DOM).
   Script clásico: expone window.FX2. Todos respetan prefers-reduced-motion. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const cargar = src => new Promise((ok, mal) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = mal; i.src = src; });
  // progreso 0→1 de una sección mientras se scrollea (de "top top" a "bottom bottom")
  function progreso(sec) {
    const r = sec.getBoundingClientRect(), total = r.height - innerHeight;
    return total > 0 ? clamp(-r.top / total) : clamp(1 - r.top / innerHeight);
  }
  function loop(fn) { let on = true, vis = true; const t0 = performance.now();
    const f = now => { if (!on) return; if (vis) fn((now - t0) / 1000); requestAnimationFrame(f); }; requestAnimationFrame(f);
    return { stop() { on = false; }, set visible(v) { vis = v; } }; }
  function visible(el, l) { new IntersectionObserver(([e]) => l.visible = e.isIntersecting, { rootMargin: '150px' }).observe(el); }
  function fitCanvas(c, dpr = Math.min(devicePixelRatio, 2)) {
    const r = c.getBoundingClientRect(); c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
    return { w: c.width, h: c.height, dpr };
  }
  // dibuja la imagen "cover" en el contexto
  function cover(g, img, W, H, fx = .5, fy = .5) {
    const s = Math.max(W / img.width, H / img.height), w = img.width * s, h = img.height * s;
    g.drawImage(img, (W - w) * fx, (H - h) * fy, w, h);
  }

  /* ---------- ANTES / DESPUÉS: arrastrar el divisor ----------
     <div class="ba" data-ba><div class="ba-a">…</div><div class="ba-b">…</div><button class="ba-h" aria-label="Mover"></button></div> */
  function antesDespues(el, inicial = .5) {
    const set = x => el.style.setProperty('--x', (clamp(x) * 100).toFixed(2) + '%');
    set(inicial);
    let drag = false;
    const mover = e => { const r = el.getBoundingClientRect(); set((e.clientX - r.left) / r.width); };
    el.addEventListener('pointerdown', e => { drag = true; el.setPointerCapture(e.pointerId); mover(e); });
    el.addEventListener('pointermove', e => { if (drag) mover(e); });
    el.addEventListener('pointerup', () => drag = false);
    const h = el.querySelector('.ba-h');
    if (h) h.addEventListener('keydown', e => { const v = parseFloat(el.style.getPropertyValue('--x')) / 100;
      if (e.key === 'ArrowLeft') set(v - .05); if (e.key === 'ArrowRight') set(v + .05); });
  }

  /* ---------- ASCII de una foto (o video) con barrido animado ---------- */
  async function asciiFoto(canvas, src, { cell = 9, chars = ' .:-=+*#%@', tinta = '#e9e6df', acento = '#ffb81c', fondo = '#111315',
                                         contraste = 1.35, vivo = true, progresoDe = null } = {}) {
    const fuente = typeof src === 'string' ? await cargar(src) : src;
    const g = canvas.getContext('2d'), tmp = document.createElement('canvas'), tg = tmp.getContext('2d', { willReadFrequently: true });
    let W, H, cols, rows, dpr;
    const medir = () => { ({ w: W, h: H, dpr } = fitCanvas(canvas)); cols = Math.ceil(W / (cell * dpr)); rows = Math.ceil(H / (cell * dpr * 1.25)); tmp.width = cols; tmp.height = rows; };
    medir(); new ResizeObserver(medir).observe(canvas);
    const L = loop(t => {
      cover(tg, fuente, cols, rows);
      const px = tg.getImageData(0, 0, cols, rows).data;
      g.fillStyle = fondo; g.fillRect(0, 0, W, H);
      g.font = `600 ${cell * dpr * 1.1}px "JetBrains Mono", ui-monospace, monospace`; g.textBaseline = 'top';
      const cw = W / cols, ch = H / rows, barrido = (t * .35) % 1.4 - .2, p = progresoDe ? progresoDe() : 1;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4; let l = (px[i] * .299 + px[i + 1] * .587 + px[i + 2] * .114) / 255;
        l = clamp((l - .5) * contraste + .5);
        if (y / rows > p) continue;                                         // se revela con el scroll
        const cerca = vivo && !reduce ? Math.max(0, 1 - Math.abs(y / rows - barrido) * 9) : 0;
        const k = Math.min(chars.length - 1, Math.floor(l * chars.length + cerca * 2 * Math.random()));
        if (k <= 0) continue;
        g.fillStyle = cerca > .3 ? acento : tinta; g.globalAlpha = .35 + l * .65;
        g.fillText(chars[k], x * cw, y * ch);
      }
      g.globalAlpha = 1;
    });
    visible(canvas, L); return L;
  }

  /* ---------- EXPLOSIÓN DE PUNTOS (dither) ----------
     dibujar(g, W, H) pinta en blanco lo que se arma con puntos; el scroll lo hace estallar en rayos */
  function explosion(canvas, dibujar, { sec, color = '#f6efe2', acento = '#e0a55a', paso = 5, fondo = null } = {}) {
    const g = canvas.getContext('2d'); let W, H, dpr, pts = [];
    const armar = () => {
      ({ w: W, h: H, dpr } = fitCanvas(canvas));
      const t = document.createElement('canvas'); t.width = W; t.height = H; const tg = t.getContext('2d', { willReadFrequently: true });
      tg.fillStyle = '#000'; tg.fillRect(0, 0, W, H); tg.fillStyle = '#fff'; tg.strokeStyle = '#fff'; dibujar(tg, W, H, dpr);
      const d = tg.getImageData(0, 0, W, H).data, s = Math.round(paso * dpr); pts = [];
      // dither ordenado (Bayer 4×4): la cantidad de puntos sigue el brillo
      const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) {
        const l = d[(y * W + x) * 4] / 255; if (l <= (B[((y / s) % 4) * 4 + (x / s) % 4] + .5) / 16) continue;
        const dx = x - W / 2, dy = y - H / 2, r = Math.hypot(dx, dy) || 1;
        pts.push([x, y, dx / r, dy / r, .4 + Math.random() * .9, Math.random()]);
      }
    };
    armar(); new ResizeObserver(armar).observe(canvas);
    const L = loop(t => {
      const p = sec ? progreso(sec) : 0, e = clamp((p - .12) / .6), e2 = e * e;
      if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, W, H); } else g.clearRect(0, 0, W, H);
      const r = 1.1 * dpr;
      for (const [x, y, ux, uy, v, s] of pts) {
        const lejos = e2 * v * Math.max(W, H) * .7, jit = reduce ? 0 : Math.sin(t * 2 + s * 40) * .6 * dpr;
        const px = x + ux * lejos + jit, py = y + uy * lejos;
        g.fillStyle = s > .82 ? acento : color;
        if (e > .02) { g.strokeStyle = g.fillStyle; g.globalAlpha = .55 * (1 - e * .6); g.lineWidth = r * 1.2; g.beginPath();
          g.moveTo(px, py); g.lineTo(px - ux * lejos * .35, py - uy * lejos * .35); g.stroke(); g.globalAlpha = 1; }
        g.fillRect(px - r, py - r, r * 2, r * 2);
      }
    });
    visible(canvas, L); return L;
  }

  /* ---------- GALERÍA EN ESPIRAL alrededor del título ---------- */
  function espiral(cont, { vueltas = 1.6, velocidad = .05, sec = null } = {}) {
    const items = [...cont.querySelectorAll('[data-orb]')], n = items.length;
    const L = loop(t => {
      const r = cont.getBoundingClientRect(), R = Math.min(r.width, r.height * 1.6) * .46;
      const p = sec ? progreso(sec) : 0, giro = (reduce ? 0 : t * velocidad) + p * 1.2;
      items.forEach((el, i) => {
        const f = i / n, a = (f * vueltas + giro) * Math.PI * 2, rr = R * (.38 + f * .62);
        const x = Math.cos(a) * rr, y = Math.sin(a) * rr * .58, z = (Math.sin(a) + 1) / 2;      // de costado: elipse
        el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(.55 + z * .6).toFixed(3)})`;
        el.style.zIndex = Math.round(z * 100); el.style.opacity = (.45 + z * .55).toFixed(2);
      });
    });
    visible(cont, L); return L;
  }

  /* ---------- BOTÓN "VENOM": tentáculos de goo hacia el cursor ----------
     <div class="venom"><svg>…filtro #goo…</svg><div class="goo"><a class="btn">…</a><i></i>×N</div></div> */
  function venom(wrap, { alcance = 260, n = 9 } = {}) {
    const goo = wrap.querySelector('.goo'), btn = wrap.querySelector(':scope > a, :scope > button');
    const blobs = [...Array(n)].map(() => { const b = document.createElement('i'); goo.appendChild(b); return { el: b, x: 0, y: 0 }; });
    let mx = null, my = null;
    if (fino) {
      addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
      document.addEventListener('pointerleave', () => mx = null);
    }
    const L = loop(t => {
      const rb = btn.getBoundingClientRect(), rg = goo.getBoundingClientRect();
      const cx = rb.left + rb.width / 2 - rg.left, cy = rb.top + rb.height / 2 - rg.top;
      let tx = cx, ty = cy, fuerza = 0;
      if (mx !== null && !reduce) {
        const dx = mx - (rb.left + rb.width / 2), dy = my - (rb.top + rb.height / 2), d = Math.hypot(dx, dy);
        fuerza = clamp(1 - (d - rb.width * .4) / alcance);
        const lim = Math.min(d, alcance * .9); tx = cx + dx / (d || 1) * lim; ty = cy + dy / (d || 1) * lim;
      }
      blobs.forEach((b, i) => {
        const k = (i + 1) / n, ox = cx + (tx - cx) * k * fuerza, oy = cy + (ty - cy) * k * fuerza;
        const wob = reduce ? 0 : Math.sin(t * 3 + i) * 4 * fuerza;
        b.x += (ox - b.x) * (.22 - k * .12); b.y += (oy + wob - b.y) * (.22 - k * .12);
        const s = (1 - k * .55) * (rb.height * .62) * (.35 + fuerza * .65);
        b.el.style.width = b.el.style.height = s.toFixed(1) + 'px';
        b.el.style.transform = `translate(${(b.x - s / 2).toFixed(1)}px,${(b.y - s / 2).toFixed(1)}px)`;
      });
      wrap.style.setProperty('--f', fuerza.toFixed(3));
    });
    visible(wrap, L); return L;
  }

  /* ---------- progreso de scroll como variable CSS --p en cada [data-p] ---------- */
  function variablesScroll() {
    const els = [...document.querySelectorAll('[data-p]')];
    const f = () => { els.forEach(el => el.style.setProperty('--p', progreso(el).toFixed(4))); requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  // aparecer
  function aparecer() {
    const els = document.querySelectorAll('.rv');
    if (reduce) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px 12% 0px' });
    els.forEach(e => io.observe(e));
  }
  // barra de arriba sólida al terminar la primera sección
  function barra(umbral) {
    const top = document.querySelector('.top'), first = document.querySelector('body > section');
    if (!top || !first) return; const chk = () => top.classList.toggle('solid', scrollY > (umbral ?? first.offsetHeight - 70));
    addEventListener('scroll', chk, { passive: true }); chk();
  }
  // créditos de las fotos (desde img/creditos.json)
  async function creditos(el) {
    try { const c = await (await fetch('img/creditos.json')).json();
      el.replaceChildren(...Object.values(c).map(x => { const a = document.createElement('a'); a.href = x.fuente; a.rel = 'noopener';
        a.textContent = `${x.autor || 'autor'} (${x.licencia})`; return a; }).flatMap((a, i) => i ? [document.createTextNode(' · '), a] : [a]));
    } catch (e) { el.textContent = 'Fotos de Wikimedia Commons (ver img/creditos.json).'; }
  }

  /* ---------- PARALLAX 3D con mapa de profundidad (WebGL puro, sin three) ----------
     foto + mapa en grises (blanco = cerca). El cursor (o el giroscopio / el scroll en celu) mueve la cámara */
  async function profundidad(canvas, src, srcProf, { fuerza = .035, sec = null } = {}) {
    const [img, prof] = await Promise.all([cargar(src), cargar(srcProf)]);
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) { canvas.replaceWith(img); return; }
    const sh = (t, c) => { const s = gl.createShader(t); gl.shaderSource(s, c); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 v;uniform sampler2D uI,uD;uniform vec2 uM,uR,uS;uniform float uF,uZ;
      vec2 cover(vec2 uv){float rs=uR.x/uR.y,ri=uS.x/uS.y;vec2 sc=rs<ri?vec2(rs/ri,1.):vec2(1.,ri/rs);return (uv-.5)*sc/uZ+.5;}
      void main(){vec2 uv=cover(v);float d=texture2D(uD,uv).r;
        vec2 o=uM*uF*(d-.45);           // lo cercano se mueve más que lo lejano
        float d2=texture2D(uD,uv+o).r; o=uM*uF*(d2-.45);
        vec3 c=texture2D(uI,uv+o).rgb; float vig=smoothstep(1.2,.35,length(v-.5)*1.4);
        gl_FragColor=vec4(c*mix(.55,1.,vig),1.);}`));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    [img, prof].forEach((im, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(w => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); });
    const U = n => gl.getUniformLocation(pr, n);
    gl.uniform1i(U('uI'), 0); gl.uniform1i(U('uD'), 1); gl.uniform2f(U('uS'), img.width, img.height); gl.uniform1f(U('uF'), fuerza);
    let tx = 0, ty = 0, mx = 0, my = 0;
    if (fino) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    const medir = () => { const { w, h } = fitCanvas(canvas, Math.min(devicePixelRatio, 1.5)); gl.viewport(0, 0, w, h); gl.uniform2f(U('uR'), w, h); };
    medir(); new ResizeObserver(medir).observe(canvas);
    const L = loop(t => {
      if (!fino && !reduce) { tx = Math.sin(t * .5) * .8; ty = Math.cos(t * .37) * .4; }      // en celu se mueve solo, despacio
      const p = sec ? progreso(sec) : 0;
      mx += (tx - mx) * .06; my += (ty - my) * .06;
      gl.uniform2f(U('uM'), reduce ? 0 : -mx, reduce ? 0 : -my); gl.uniform1f(U('uZ'), 1.06 + p * .25);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    visible(canvas, L); return L;
  }
  window.FX2 = { profundidad, cargar, progreso, cover, antesDespues, asciiFoto, explosion, espiral, venom, variablesScroll, aparecer, barra, creditos, reduce, fino };
})();

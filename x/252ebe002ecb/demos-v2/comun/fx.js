/* fx.js — efectos de scroll 3D de Studio malu (ver skill efectos-scroll-3d).
   Script clásico (anda con doble clic, file://). La página lo inicializa desde un <script type="module">:
     import * as THREE from 'three'; import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
     FX.init(THREE, RoomEnvironment); FX.exploded('id', {...});
   Requiere gsap + ScrollTrigger + Lenis cargados antes. */
(function () {
  let T, RoomEnv, lenis = null, DPR = 1;
  const stages = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 700px)').matches;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp01 = v => Math.min(1, Math.max(0, v));
  const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  function init(THREE, RoomEnvironment) {
    T = THREE; RoomEnv = RoomEnvironment;
    DPR = Math.min(devicePixelRatio, mobile ? 1.5 : 1.75);
    gsap.registerPlugin(ScrollTrigger);
    if (!reduce && window.Lenis) {
      lenis = new Lenis({ lerp: .1 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
        const el = document.querySelector(a.getAttribute('href')); if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -10 }); }
      }));
    }
    gsap.ticker.add(time => {
      for (const s of stages) {
        s.p += (s.pt - s.p) * (reduce ? 1 : .12);
        const away = s.mouseT.x > 5;
        if (away) s.mouse.set(9, 9);
        else if (s.mouse.x > 5) s.mouse.copy(s.mouseT);
        else s.mouse.lerp(s.mouseT, .12);
        if (!s.visible) continue;
        s.prog && s.prog.style.setProperty('--p', s.p.toFixed(3));
        s.sec.style.setProperty('--p', s.p.toFixed(3));
        s.update(time, s.p);
        s.render ? s.render() : s.renderer.render(s.scene, s.camera);
      }
    });
    reveal();
    // barra de arriba: sólida cuando se termina la primera sección
    const top = document.querySelector('.top'), first = document.querySelector('body > section');
    if (top && first) {
      const chk = () => top.classList.toggle('solid', scrollY > first.offsetHeight - 70);
      addEventListener('scroll', chk, { passive: true }); chk();
    }
  }

  // Aparecer al entrar (antes de que el bloque entre del todo)
  function reveal() {
    const els = document.querySelectorAll('.rv');
    if (reduce) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
      { rootMargin: '0px 0px 12% 0px' });
    els.forEach((e, i) => { e.style.setProperty('--d', (i % 4) * 60 + 'ms'); io.observe(e); });
  }

  // Un canvas por sección; la sección define el largo del scroll (alto en CSS)
  function stage(sec, { fov = 35, z = 10, bg = null, scrub = null } = {}) {
    if (typeof sec === 'string') sec = document.getElementById(sec);
    const canvas = sec.querySelector('canvas');
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: bg === null, powerPreference: 'high-performance' });
    renderer.setPixelRatio(DPR);
    const scene = new T.Scene();
    if (bg) scene.background = new T.Color(bg);
    const camera = new T.PerspectiveCamera(fov, 1, .1, 100); camera.position.z = z;
    const s = { sec, canvas, renderer, scene, camera, p: 0, pt: 0, visible: false, w: 1, h: 1,
                mouse: new T.Vector2(9, 9), mouseT: new T.Vector2(9, 9), prog: sec.querySelector('[data-prog]') };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      s.w = Math.max(1, r.width); s.h = Math.max(1, r.height);
      renderer.setSize(s.w, s.h, false);
      camera.aspect = s.w / s.h; camera.updateProjectionMatrix();
      s.onResize && s.onResize();
    };
    new ResizeObserver(resize).observe(canvas);
    const trig = scrub || sec;
    ScrollTrigger.create({ trigger: trig, start: 'top top', end: 'bottom bottom', onUpdate: st => s.pt = st.progress });
    new IntersectionObserver(([e]) => s.visible = e.isIntersecting, { rootMargin: '200px' }).observe(canvas);
    const target = sec;
    target.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect();
      s.mouseT.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1));
    });
    target.addEventListener('pointerleave', () => s.mouseT.set(9, 9));
    stages.push(s);
    queueMicrotask(resize);
    return s;
  }
  const halfView = s => { const h = Math.tan(T.MathUtils.degToRad(s.camera.fov / 2)) * s.camera.position.z; return { x: h * s.camera.aspect, y: h }; };
  const mx = s => s.mouse.x > 5 ? 0 : s.mouse.x, my = s => s.mouse.y > 5 ? 0 : s.mouse.y;

  function cardCanvas(w, h, draw, srgb = false) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.anisotropy = 4;
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  function envLights(s, intensity = 1.6) {
    const pm = new T.PMREMGenerator(s.renderer);
    s.scene.environment = pm.fromScene(new RoomEnv(), .04).texture;
    const key = new T.DirectionalLight('#fff', intensity); key.position.set(4, 6, 5); s.scene.add(key);
  }
  const mat = (c, m = .2, r = .5, extra = {}) => new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r, ...extra });

  /* ---------- 1 · VISTA EXPLOSIONADA ----------
     build(add, mat, T) arma las piezas: add(geo, material, [x,y,z], [dx,dy,dz], [rx,ry,rz]) */
  function exploded(id, { build, bg = null, fov = 30, z = 14, zOut = 7, tilt = .35, spin = .15, lookUp = 1, openAt = .7, onProgress, x = 0, yMobile = -1.7, zMobile = 1.7 } = {}) {
    if (mobile) z *= zMobile;
    const s = stage(id, { fov, z, bg });
    envLights(s);
    const prod = new T.Group(); prod.rotation.x = tilt; prod.position.x = mobile ? 0 : x; prod.position.y = mobile ? yMobile : 0; s.scene.add(prod);
    const parts = [];
    const add = (geo, material, pos, dir, rot = [0, 0, 0]) => {
      const m = new T.Mesh(geo, material);
      m.position.set(...pos);
      m.userData = { base: m.position.clone(), dir: new T.Vector3(...dir), rot: new T.Vector3(...rot) };
      prod.add(m); parts.push(m); return m;
    };
    build(add, mat, T, prod);
    parts.forEach(m => m.userData.baseRot = m.rotation.clone());
    s.update = (t, p) => {
      const e = ease(clamp01(p / openAt));
      for (const m of parts) {
        const u = m.userData;
        m.position.copy(u.base).addScaledVector(u.dir, e);
        m.rotation.set(u.baseRot.x + u.rot.x * e, u.baseRot.y + u.rot.y * e, u.baseRot.z + u.rot.z * e);
      }
      prod.rotation.y = t * spin + p * 1.6 + mx(s) * .25;
      s.camera.position.z = z + e * zOut;
      s.camera.position.y = e * .5;
      s.camera.lookAt(0, lookUp * e, 0);
      onProgress && onProgress(e, p);
    };
    return s;
  }

  /* ---------- 2 · DISTORSIÓN LÍQUIDA ---------- a y b: funciones que dibujan en un canvas W×H */
  function liquid(id, { a, b, W = 1600, H = 1000, from = .15, to = .85, scale = 3 } = {}) {
    const s = stage(id);
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uni = { uA: { value: cardCanvas(W, H, a) }, uB: { value: cardCanvas(W, H, b) }, uP: { value: 0 }, uTime: { value: 0 },
                  uVel: { value: 0 }, uMouse: { value: new T.Vector2(9, 9) }, uRes: { value: new T.Vector2(1, 1) },
                  uImg: { value: new T.Vector2(W, H) }, uScale: { value: scale } };
    s.scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      uniforms: uni,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
      fragmentShader: `
        uniform sampler2D uA, uB; uniform float uP, uTime, uVel, uScale; uniform vec2 uMouse, uRes, uImg; varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
          return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
        float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*noise(p); p *= 2.; a *= .5; } return v; }
        vec2 cover(vec2 uv){ float rs = uRes.x/uRes.y, ri = uImg.x/uImg.y;
          vec2 sc = rs < ri ? vec2(rs/ri, 1.) : vec2(1., ri/rs); return (uv - .5) * sc + .5; }
        void main(){
          vec2 uv = vUv, asp = vec2(uRes.x/uRes.y, 1.);
          vec2 m = uMouse * .5 + .5; vec2 dm = (uv - m) * asp; float d = length(dm);
          vec2 ripple = normalize(dm + 1e-5) * sin(d * 38. - uTime * 6.) * exp(-d * 7.) * .016;
          float n = fbm(uv * uScale + vec2(uTime * .04, 0.));
          float edge = uP * 1.4 - .2;
          float k = smoothstep(edge - .08, edge + .08, n);
          float band = 1. - abs(k * 2. - 1.);
          vec2 off = (vec2(fbm(uv * 4. + uTime * .25), fbm(uv * 4. - uTime * .2)) - .5) * (band * .16 + uVel * .05) + ripple;
          float split = .002 + uVel * .01 + band * .008;
          vec2 ua = cover(uv + off);
          vec3 A = vec3(texture2D(uA, ua + vec2(split, 0.)).r, texture2D(uA, ua).g, texture2D(uA, ua - vec2(split, 0.)).b);
          vec3 B = vec3(texture2D(uB, ua + vec2(split, 0.)).r, texture2D(uB, ua).g, texture2D(uB, ua - vec2(split, 0.)).b);
          gl_FragColor = vec4(mix(B, A, k) + band * .06, 1.);
        }`
    })));
    s.camera = cam;
    s.onResize = () => uni.uRes.value.set(s.w, s.h);
    let vel = 0;
    s.update = (t, p) => {
      const v = lenis ? Math.min(Math.abs(lenis.velocity) / 40, 1) : 0;
      vel += (v - vel) * .08;
      uni.uVel.value = vel; uni.uTime.value = t; uni.uP.value = sstep(from, to, p);
      uni.uMouse.value.copy(s.mouse);
    };
    return s;
  }

  /* ---------- 3 · PARTÍCULAS QUE ARMAN UNA IMAGEN ---------- draw(g, W, H): blanco sobre negro */
  function particles(id, { draw, colors = ['#ffffff', '#f2770c'], ratio = .55, worldW = 9, size = .045, accent = .28,
                           assemble = [0, .45], scatter = [.82, 1], additive = true, bg = null, z = 10, x = 0 } = {}) {
    const s = stage(id, { fov: 35, z, bg });
    const IW = mobile ? 300 : 420, IH = Math.round(IW * ratio), STEP = mobile ? 3 : 2;
    const c = document.createElement('canvas'); c.width = IW; c.height = IH;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.fillRect(0, 0, IW, IH); g.fillStyle = '#fff'; g.strokeStyle = '#fff';
    draw(g, IW, IH);
    const px = g.getImageData(0, 0, IW, IH).data;
    const target = [], rnd = [], seed = [], lum = [];
    for (let y = 0; y < IH; y += STEP) for (let x = 0; x < IW; x += STEP) {
      const l = px[(y * IW + x) * 4] / 255; if (l < .15) continue;
      target.push((x / IW - .5) * worldW, -(y / IH - .5) * worldW * IH / IW, 0);
      const r = 6 + Math.random() * 6, th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1);
      rnd.push(r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph) - 4);
      seed.push(Math.random()); lum.push(l);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(target, 3));
    geo.setAttribute('aRandom', new T.Float32BufferAttribute(rnd, 3));
    geo.setAttribute('aSeed', new T.Float32BufferAttribute(seed, 1));
    geo.setAttribute('aLum', new T.Float32BufferAttribute(lum, 1));
    const uni = { uP: { value: 0 }, uTime: { value: 0 }, uMouse: { value: new T.Vector2(99, 99) }, uScale: { value: 1 },
                  uSize: { value: size }, uC1: { value: new T.Color(colors[0]) }, uC2: { value: new T.Color(colors[1]) },
                  uAcc: { value: 1 - accent }, uAs: { value: new T.Vector2(...assemble) }, uSc: { value: new T.Vector2(...scatter) } };
    const pts = new T.Points(geo, new T.ShaderMaterial({
      uniforms: uni, transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending,
      vertexShader: `
        uniform float uP, uTime, uScale, uSize; uniform vec2 uMouse, uAs, uSc;
        attribute vec3 aRandom; attribute float aSeed, aLum; varying float vA, vSeed;
        void main(){
          float k = smoothstep(uAs.x, uAs.y, uP) * (1. - smoothstep(uSc.x, uSc.y, uP));
          float kk = clamp(k * 1.5 - aSeed * .5, 0., 1.); kk = kk*kk*(3.-2.*kk);
          vec3 pos = mix(aRandom, position, kk);
          pos += vec3(sin(uTime*.8 + aSeed*40.), cos(uTime*.7 + aSeed*31.), sin(uTime*.5 + aSeed*17.)) * (.02 + (1.-kk)*.3);
          vec2 dir = pos.xy - uMouse; float d = length(dir);
          pos.xy += normalize(dir + 1e-4) * smoothstep(1.3, 0., d) * .7 * kk;
          vec4 mv = modelViewMatrix * vec4(pos, 1.);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * uScale * (.5 + aLum*.7) * (.6 + aSeed*.8) / -mv.z;
          vA = (.25 + .75*kk) * (.5 + aLum*.5); vSeed = aSeed;
        }`,
      fragmentShader: `
        uniform vec3 uC1, uC2; uniform float uAcc; varying float vA, vSeed;
        void main(){
          float d = length(gl_PointCoord - .5); if (d > .5) discard;
          gl_FragColor = vec4(mix(uC1, uC2, step(uAcc, vSeed)), smoothstep(.5, .05, d) * vA * .9);
        }`
    }));
    pts.position.x = mobile ? 0 : x; s.scene.add(pts);
    s.onResize = () => {
      uni.uScale.value = s.h * DPR / (2 * Math.tan(T.MathUtils.degToRad(s.camera.fov / 2)));
      const k = Math.min(1, halfView(s).x * 2 * .92 / worldW); pts.scale.setScalar(k);   // que entre a lo ancho (celu)
    };
    s.update = (t, p) => {
      uni.uP.value = p; uni.uTime.value = t;
      const hv = halfView(s);
      if (s.mouse.x > 5) uni.uMouse.value.set(99, 99); else uni.uMouse.value.set(s.mouse.x * hv.x - pts.position.x, s.mouse.y * hv.y);
      pts.rotation.y = (p - .5) * .5;
    };
    return s;
  }

  /* ---------- 4 · GALERÍA EN ESPIRAL ---------- cards: [(g,w,h)=>{}] dibujos 512×640 */
  function spiral(id, { cards, bg = '#0b1626', step = .62, rise = .62, R = 3.4, cw = 1.6, ch = 2, fogNear = 7, fogFar = 15, onFront, offsetX = 0, offsetXMobile = 0, offsetYMobile = 0 } = {}) {
    const s = stage(id, { fov: 40, z: 9, bg });
    s.scene.fog = new T.Fog(bg, fogNear, fogFar);
    const pivot = new T.Group(); s.scene.add(pivot);
    const group = new T.Group(); pivot.add(group);
    pivot.position.set(mobile ? offsetXMobile : offsetX, mobile ? offsetYMobile : 0, 0);
    const N = cards.length;
    const meshes = cards.map((draw, i) => {
      const m = new T.Mesh(new T.PlaneGeometry(cw, ch), new T.MeshBasicMaterial({ map: cardCanvas(512, Math.round(512 * ch / cw), draw, true), side: T.DoubleSide }));
      const a = i * step;
      m.position.set(Math.sin(a) * R, -i * rise, Math.cos(a) * R);
      m.rotation.y = a; group.add(m); return m;
    });
    let last = -1;
    s.update = (t, p) => {
      const f = p * (N - 1);
      group.rotation.y = -f * step; group.position.y = f * rise;
      meshes.forEach((m, i) => m.scale.setScalar(1 + Math.max(0, 1 - Math.abs(i - f)) * .22));
      s.camera.position.x += (mx(s) * .8 - s.camera.position.x) * .05;
      s.camera.position.y += (my(s) * .5 - s.camera.position.y) * .05;
      s.camera.lookAt(pivot.position.x * .35, pivot.position.y * .35, R * .55);
      const fr = Math.round(f); if (fr !== last) { last = fr; onFront && onFront(fr); }
    };
    return s;
  }

  /* ---------- 5 · ASCII ---------- build(scene, T) devuelve un objeto a rotar */
  function ascii(id, { build, bg = '#12233c', ink = '#f4f1ea', hot = '#f2770c', chars = ' .:-=+*#%@', cell = 11, from = .05, to = .6, gain = 2.2, turn = 3 } = {}) {
    const s = stage(id, { fov: 35, z: 9, bg });
    envLights(s, 2.5);
    const obj = build(s.scene, T, mat);
    const rt = new T.WebGLRenderTarget(1, 1);
    const CW = 48;
    const atlas = cardCanvas(CW * chars.length, CW, g => {
      g.fillStyle = '#000'; g.fillRect(0, 0, CW * chars.length, CW);
      g.fillStyle = '#fff'; g.font = `700 ${CW * .9}px "JetBrains Mono", ui-monospace, Consolas, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
      [...chars].forEach((c, i) => g.fillText(c, i * CW + CW / 2, CW / 2 + 2));
    });
    atlas.generateMipmaps = false; atlas.minFilter = T.LinearFilter;
    const post = new T.Scene(), ocam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const col = c => new T.Color(c);
    const uni = { uScene: { value: rt.texture }, uGlyphs: { value: atlas }, uRes: { value: new T.Vector2(1, 1) }, uCell: { value: cell },
                  uP: { value: 0 }, uCount: { value: chars.length }, uBg: { value: col(bg) }, uInk: { value: col(ink) }, uHot: { value: col(hot) }, uGain: { value: gain } };
    post.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      uniforms: uni,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
      fragmentShader: `
        uniform sampler2D uScene, uGlyphs; uniform vec2 uRes; uniform float uCell, uP, uCount, uGain; uniform vec3 uBg, uInk, uHot; varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        vec3 srgb(vec3 c){ return pow(c, vec3(1./2.2)); }
        void main(){
          vec2 px = vUv * uRes; vec2 cell = floor(px / uCell);
          vec3 c = srgb(texture2D(uScene, (cell + .5) * uCell / uRes).rgb);
          vec3 b = srgb(uBg);
          float l = clamp(length(c - b) * uGain * .6, 0., .999);
          float gi = floor(l * uCount);
          vec2 inCell = fract(px / uCell);
          float g = texture2D(uGlyphs, vec2((gi + inCell.x) / uCount, inCell.y)).r;
          vec3 fg = mix(srgb(uInk), srgb(uHot), smoothstep(.45, .85, l));
          vec3 asc = mix(b, fg, g);
          vec3 orig = srgb(texture2D(uScene, vUv).rgb);
          gl_FragColor = vec4(mix(orig, asc, step(hash(cell), uP)), 1.);
        }`
    })));
    s.onResize = () => { rt.setSize(s.w * DPR, s.h * DPR); uni.uRes.value.set(s.w * DPR, s.h * DPR); uni.uCell.value = (mobile ? cell * .75 : cell) * DPR; };
    s.update = (t, p) => {
      if (obj) obj.rotation.set(.3 + p * 1.2 * turn / 3 + my(s) * .2, (t * .25 + p * 3) * turn / 3 + mx(s) * .3, 0);
      uni.uP.value = sstep(from, to, p);
    };
    s.render = () => { s.renderer.setRenderTarget(rt); s.renderer.render(s.scene, s.camera); s.renderer.setRenderTarget(null); s.renderer.render(post, ocam); };
    return s;
  }

  window.FX = { init, stage, exploded, liquid, particles, spiral, ascii, cardCanvas, mat, ease, clamp01, sstep, get T() { return T; }, mobile, reduce, stages };
})();

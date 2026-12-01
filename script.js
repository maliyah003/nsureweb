// ---------- Header: scroll shadow + mobile menu ----------
(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav__toggle');
  const links = document.getElementById('nav-links');

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const setOpen = (open) => {
    links.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
})();

// ---------- Hero: animated dot-cloud "telemetry signals" ----------
(() => {
  const hero = document.querySelector('.hero');
  const strip = document.querySelector('.hero__strip');
  const canvas = document.querySelector('.hero__canvas');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Each cloud: centre (cx, cy) and radii (rx, ry) as fractions of the canvas,
  // dot spacing, dot radius, base opacity and a phase for its motion.
  const CLOUDS = [
    { cx: .74, cy: .07, rx: .13, ry: .06,  gap: 6,   r: 1.4, a: .5,  p: 0.0 },
    { cx: .26, cy: .20, rx: .12, ry: .065, gap: 7.5, r: 2.1, a: .95, p: 1.1 },
    { cx: .80, cy: .27, rx: .13, ry: .065, gap: 6,   r: 1.4, a: .5,  p: 2.3 },
    { cx: .20, cy: .42, rx: .14, ry: .07,  gap: 8,   r: 2.3, a: 1.0, p: 3.1 },
    { cx: .48, cy: .62, rx: .11, ry: .06,  gap: 7,   r: 2.0, a: .9,  p: 4.2 },
    { cx: .84, cy: .56, rx: .12, ry: .065, gap: 6,   r: 1.4, a: .5,  p: 5.0 },
    { cx: .78, cy: .80, rx: .12, ry: .06,  gap: 6,   r: 1.5, a: .6,  p: 5.9 },
    { cx: .52, cy: .95, rx: .14, ry: .03,  gap: 5.5, r: 1.5, a: .65, p: 0.7 },
  ];

  let w = 0, h = 0, dpr = 1, clouds = [];
  let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;

  function build() {
    const stripH = strip.offsetHeight;
    hero.style.setProperty('--strip-h', stripH + 'px');
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    w = rect.width; h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const scale = Math.max(.6, Math.min(1.2, w / 900));
    clouds = CLOUDS.map((c) => {
      const cx = c.cx * w, cy = c.cy * h;
      const rx = c.rx * Math.max(w, 560) * 1.1, ry = c.ry * Math.max(h, 560) * 1.1;
      const gap = c.gap * scale;
      const dots = [];
      // Hex-packed grid clipped to a soft-edged ellipse
      for (let y = -ry, row = 0; y <= ry; y += gap * .8, row++) {
        const off = (row % 2) * gap / 2;
        for (let x = -rx + off; x <= rx; x += gap) {
          const d = (x * x) / (rx * rx) + (y * y) / (ry * ry);
          const jitter = Math.random() * .18;
          if (d > 1 - jitter) continue;
          dots.push({ x, y, edge: d, seed: Math.random() * Math.PI * 2 });
        }
      }
      return { ...c, x: cx, y: cy, rx, r: c.r * scale, dots };
    });
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    mouseX += (targetX - mouseX) * .05;
    mouseY += (targetY - mouseY) * .05;

    for (const c of clouds) {
      // Slow drift per cloud + subtle parallax toward the pointer
      const depth = c.a;
      const ox = Math.sin(t * .00025 + c.p) * 14 + mouseX * 18 * depth;
      const oy = Math.cos(t * .0003 + c.p) * 8 + mouseY * 12 * depth;
      // A "signal pulse" sweeping across each cloud
      const sweep = ((t * .00018 + c.p * .3) % 1.6) - .3;

      for (const d of c.dots) {
        const along = d.x / (2 * c.rx) + .5; // 0..1 across the cloud's width
        const pulse = Math.max(0, 1 - Math.abs(along - sweep) * 6);
        const twinkle = .75 + .25 * Math.sin(t * .002 + d.seed);
        const fade = 1 - Math.pow(d.edge, 3) * .55;
        const alpha = Math.min(1, c.a * fade * twinkle + pulse * .35);
        const radius = c.r * (1 + pulse * .45);
        const y = d.y + Math.sin(t * .0012 + d.x * .03 + c.p) * 1.5;

        ctx.fillStyle = `rgba(255, ${Math.round(98 + 40 * (1 - c.a))}, ${Math.round(40 + 50 * (1 - c.a))}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(c.x + d.x + ox, c.y + y + oy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  let raf = 0, visible = true;
  function loop(t) {
    draw(t);
    if (visible && !reduceMotion) raf = requestAnimationFrame(loop);
  }

  function start() {
    cancelAnimationFrame(raf);
    build();
    if (reduceMotion) draw(0); else raf = requestAnimationFrame(loop);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !reduceMotion) { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  }).observe(hero);

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    targetX = (e.clientX - r.left) / r.width - .5;
    targetY = (e.clientY - r.top) / r.height - .5;
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(start, 120);
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();

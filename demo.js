// Live demo on the home page: made-up vehicles driving real roads, drawn over a picture of the map.
// Runs only while it is on screen. With "reduce motion" on, vehicles stand still and can still be opened.
(() => {
  const root = document.querySelector('.live');
  const D = window.NSURE_DEMO;
  if (!root || !D) return;
  const $ = (s) => root.querySelector(s);
  const map = $('.live__map'), world = $('.live__world'), pins = $('.live__pins'), list = $('.live__list'), toasts = $('.live__toasts');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const SPEEDUP = 20;            // seconds of driving per second on screen
  const LIMIT = 60;              // km/h, the sample company's speed limit
  const STATUS = { moving: ['Moving', '#157F3C'], idling: ['Idling', '#B45309'], stationary: ['Stationary', '#0062CC'] };
  const NS = 'http://www.w3.org/2000/svg';

  const makePath = (flat) => {
    const p = [], cum = [0];
    for (let i = 0; i < flat.length; i += 2) p.push([flat[i], flat[i + 1]]);
    for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const len = cum[cum.length - 1];
    const at = (d) => {
      d = Math.max(0, Math.min(len, d));
      let a = 0, b = cum.length - 1;
      while (b - a > 1) { const m = (a + b) >> 1; if (cum[m] <= d) a = m; else b = m; }
      const k = (d - cum[a]) / ((cum[b] - cum[a]) || 1);
      return [p[a][0] + (p[b][0] - p[a][0]) * k, p[a][1] + (p[b][1] - p[a][1]) * k];
    };
    return { len, at };
  };

  const fleet = [
    { name: 'LORRY 01', kind: 'lorry', route: 'lorry', at: 0.5, dir: 1, kmh: 48 },
    { name: 'BUS 02', kind: 'bus', route: 'bus', at: 0.24, dir: 1, kmh: 55 },
    { name: 'VAN 03', kind: 'van', route: 'van', at: 0.2, dir: 1, kmh: 40 },
    { name: 'TIPPER 04', kind: 'tipper', route: 'tipper', at: 0.42, dir: -1, kmh: 42 },
    { name: 'LORRY 05', kind: 'lorry', route: 'lorry', at: 0.12, dir: 1, kmh: 50 },
    { name: 'CAR 06', kind: 'car', route: 'car', at: 0.62, dir: 1, kmh: 46 },
    { name: 'LORRY 07', kind: 'lorry', route: 'car', at: 0.06, dir: 1, kmh: 0, parked: 'idling' },
  ];

  /* zones */
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${D.w} ${D.h}`);
  svg.setAttribute('aria-hidden', 'true');
  for (const [, x, y, r, color] of D.zones) {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r);
    c.setAttribute('fill', color); c.setAttribute('stroke', color);
    svg.append(c);
  }
  world.append(svg);

  /* vehicles: a pin on the map and a row in the list */
  let sel = null, cam = null;
  for (const v of fleet) {
    v.path = makePath(D.routes[v.route]);
    v.d = v.at * v.path.len;
    v.wait = 0; v.heading = null; v.inside = new Set(); v.lastSpeeding = -1e9;
    v.pin = document.createElement('button');
    v.pin.type = 'button'; v.pin.className = 'pin'; v.pin.tabIndex = -1; v.pin.setAttribute('aria-hidden', 'true');
    v.pin.innerHTML = `<span class="pin__label">${v.name}</span><svg viewBox="0 0 64 64">${D.icons[v.kind]}</svg>`;
    v.icon = v.pin.querySelector('svg');
    v.pin.addEventListener('click', () => select(v));
    pins.append(v.pin);
    v.row = document.createElement('button');
    v.row.type = 'button'; v.row.className = 'vrow'; v.row.setAttribute('aria-pressed', 'false');
    v.row.innerHTML = `<i></i><span><b>${v.name}</b><small></small></span><em></em>`;
    [v.dot, v.near, v.kmhEl] = [v.row.querySelector('i'), v.row.querySelector('small'), v.row.querySelector('em')];
    v.row.addEventListener('click', () => select(sel === v ? null : v));
    list.append(v.row);
  }

  const nearest = (p) => D.places.reduce((a, b) => (Math.hypot(p[0] - a[1], p[1] - a[2]) < Math.hypot(p[0] - b[1], p[1] - b[2]) ? a : b))[0];

  function toast(v, text, tone) {
    const el = document.createElement('div');
    el.className = `toast toast--${tone}`;
    el.innerHTML = `<b>${v.name}</b><span>${text}</span>`;
    toasts.prepend(el);
    while (toasts.children.length > 2) toasts.lastChild.remove();
    setTimeout(() => { el.classList.add('is-gone'); setTimeout(() => el.remove(), 400); }, 5200);
  }

  function step(v, dt, now, quiet) {
    if (v.parked) { v.speed = 0; v.status = v.parked; }
    else if (v.wait > 0) { v.wait -= dt; v.speed = 0; v.status = 'stationary'; }
    else {
      v.speed = v.kmh * (0.95 + 0.2 * Math.sin(v.d / 23 + v.kmh));
      v.status = 'moving';
      v.d += v.dir * ((v.speed / 3600) * SPEEDUP / D.kmPerPx) * dt;
      if (v.d <= 0 || v.d >= v.path.len) { v.d = Math.max(0, Math.min(v.path.len, v.d)); v.dir *= -1; v.wait = 7; }
    }
    v.p = v.path.at(v.d);
    const a = v.path.at(v.d - 2.5 * v.dir), b = v.path.at(v.d + 2.5 * v.dir);
    const want = (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI;
    if (v.heading === null) v.heading = want;
    const turn = ((want - v.heading + 540) % 360) - 180;
    v.heading += turn * Math.min(1, dt * 5);
    for (const [name, x, y, r] of D.zones) {
      const inNow = Math.hypot(v.p[0] - x, v.p[1] - y) < r;
      if (inNow === v.inside.has(name)) continue;
      if (inNow) v.inside.add(name); else v.inside.delete(name);
      if (!quiet) toast(v, `${inNow ? 'Entered' : 'Left'} zone: ${name}`, 'zone');
    }
    if (!quiet && v.speed > LIMIT && now - v.lastSpeeding > 30000) { v.lastSpeeding = now; toast(v, `Speeding: ${Math.round(v.speed)} km/h (limit ${LIMIT})`, 'speed'); }
  }

  function target() {
    const w = map.clientWidth, h = map.clientHeight, cover = Math.max(w / D.w, h / D.h);
    const z = sel ? Math.max(cover, 1.65) : cover;
    const c = sel ? sel.p : [D.w * 0.63, D.h * 0.47];
    const hw = w / 2 / z, hh = h / 2 / z;
    return { z, x: Math.max(hw, Math.min(D.w - hw, c[0])), y: Math.max(hh, Math.min(D.h - hh, c[1])) };
  }
  function draw(dt) {
    const t = target(), k = cam && !still.matches ? 1 - Math.exp(-dt * 4.5) : 1;
    cam = cam ? { z: cam.z + (t.z - cam.z) * k, x: cam.x + (t.x - cam.x) * k, y: cam.y + (t.y - cam.y) * k } : t;
    const w = map.clientWidth, h = map.clientHeight;
    const ox = Math.min(0, Math.max(w - D.w * cam.z, w / 2 - cam.x * cam.z)), oy = Math.min(0, Math.max(h - D.h * cam.z, h / 2 - cam.y * cam.z));
    world.style.transform = `translate(${ox}px, ${oy}px) scale(${cam.z / 2})`;
    for (const v of fleet) {
      v.pin.style.transform = `translate(${ox + v.p[0] * cam.z}px, ${oy + v.p[1] * cam.z}px)`;
      v.icon.style.transform = `rotate(${v.heading}deg)`;
    }
  }

  function panel() {
    const n = { moving: 0, idling: 0, stationary: 0 };
    for (const v of fleet) {
      n[v.status]++;
      const [label, color] = STATUS[v.status], near = nearest(v.p);
      v.row.style.setProperty('--c', color); v.pin.style.setProperty('--c', color);
      v.near.textContent = `${label} near ${near}`;
      v.kmhEl.textContent = v.status === 'moving' ? `${Math.round(v.speed)} km/h` : '';
    }
    for (const s in n) $(`[data-count="${s}"]`).textContent = n[s];
    if (!sel) return;
    $('[data-v="speed"]').textContent = Math.round(sel.speed);
    $('[data-v="ignition"]').textContent = sel.status === 'stationary' ? 'Off' : 'On';
    $('[data-v="place"]').textContent = nearest(sel.p);
  }

  function select(v) {
    sel = v;
    for (const x of fleet) { x.row.setAttribute('aria-pressed', String(x === v)); x.pin.classList.toggle('is-on', x === v); }
    root.classList.toggle('has-pick', !!v);
    $('.live__pick b').textContent = v ? v.name : '';
    panel();
    if (still.matches) draw(0);
  }
  $('.live__all').addEventListener('click', () => select(null));

  let raf = 0, last = 0, lastPanel = 0, shown = false;
  function frame(now) {
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    for (const v of fleet) step(v, dt, now, false);
    draw(dt);
    if (now - lastPanel > 500) { lastPanel = now; panel(); }
    raf = requestAnimationFrame(frame);
  }
  const run = () => {
    const on = shown && !still.matches && !document.hidden;
    if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  for (const v of fleet) step(v, 0, 0, true);
  select(matchMedia('(max-width: 900px)').matches ? fleet[0] : null);
  draw(0);
  new IntersectionObserver((e) => { shown = e[0].isIntersecting; run(); }, { rootMargin: '80px' }).observe(map);
  document.addEventListener('visibilitychange', run);
  still.addEventListener('change', run);
  new ResizeObserver(() => { cam = null; draw(0); }).observe(map);
  root.classList.add('is-ready');
})();

// Before / after: drag to compare the raw GPS line with the one Nsure draws
(() => {
  const box = document.querySelector('.compare');
  if (!box) return;
  const input = box.querySelector('input');
  const set = () => box.style.setProperty('--x', `${input.value}%`);
  input.addEventListener('input', set);
  set();
})();

// The app's own vehicle drawings next to each industry
document.querySelectorAll('[data-icon]').forEach((el) => {
  const art = window.NSURE_DEMO && window.NSURE_DEMO.icons[el.dataset.icon];
  if (art) el.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${art}</svg>`;
});

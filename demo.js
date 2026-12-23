// Live demo on the home page: the Nsure Telemetry dashboard (same layout, colours, icons and icon sizes as the app) with
// made-up vehicles driving real roads over a picture of the map. Runs only while on screen; with "reduce motion" on,
// vehicles stand still and everything can still be opened.
(() => {
  const root = document.querySelector('.live');
  const D = window.NSURE_DEMO;
  if (!root || !D) return;
  const $ = (s) => root.querySelector(s);
  const map = $('.live__map'), world = $('.live__world'), pins = $('.live__pins'), toasts = $('.live__toasts');
  const panel = $('.live__panel'), chips = $('.live__chips'), search = $('.live__search input');
  const still = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 900px)');
  const SPEEDUP = 20;            // seconds of driving per second on screen
  const LIMIT = 60;              // km/h, the sample company's speed limit
  const BASE_ZOOM = 11.1;        // map zoom the picture was taken at
  const LABEL = { moving: 'Moving', idling: 'Idling', stationary: 'Stationary' };
  const NS = 'http://www.w3.org/2000/svg';
  // same rule as the app (vehicleIconPx): small when zoomed out, bigger when zoomed in
  const iconPx = (zoom) => Math.round(Math.min(44, Math.max(12, 12 + (zoom - 7) * 3)));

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

  // at: where it starts on its road (0-1); from/to: the part of the road it drives
  const fleet = [
    { name: 'LORRY 01', kind: 'lorry', route: 'lorry', at: 0.5, dir: 1, from: 0.4, to: 1, kmh: 48, driver: 'Nimal', odo: 48282 },
    { name: 'BUS 02', kind: 'bus', route: 'bus', at: 0.3, dir: 1, from: 0, to: 0.62, kmh: 55, driver: 'Kasun', odo: 91401 },
    { name: 'VAN 03', kind: 'van', route: 'van', at: 0.2, dir: 1, from: 0, to: 1, kmh: 40, driver: 'Dilani', odo: 22904 },
    { name: 'TIPPER 04', kind: 'tipper', route: 'tipper', at: 0.42, dir: -1, from: 0, to: 1, kmh: 42, driver: 'Ruwan', odo: 67155 },
    { name: 'LORRY 05', kind: 'lorry', route: 'lorry', at: 0.42, dir: 1, from: 0.36, to: 0.9, kmh: 50, status: 'idling', driver: 'Saman', odo: 36012 },
    { name: 'CAR 06', kind: 'car', route: 'car', at: 0.62, dir: 1, from: 0, to: 1, kmh: 46, driver: 'Ajith', odo: 18463 },
    { name: 'LORRY 07', kind: 'lorry', route: 'lorry', at: 0.352, dir: 1, from: 0, to: 1, kmh: 0, status: 'stationary', driver: 'Sunil', odo: 72311 },
  ];
  const day = { km: 190, moving: 6 * 3600 + 960, idle: 660, parked: 8 * 3600 + 2040, speeding: 4 };
  const alerts = [
    { name: 'BUS 02', text: 'Speeding: 72 km/h (limit 60)', kind: 'speed', at: Date.now() - 3 * 60000 },
    { name: 'LORRY 01', text: 'Left zone: Kegalle yard', kind: 'zone', at: Date.now() - 11 * 60000 },
    { name: 'TIPPER 04', text: 'Alarm: Power cut', kind: 'alarm', at: Date.now() - 41 * 60000 },
    { name: 'LORRY 07', text: 'Entered zone: Kegalle yard', kind: 'zone', at: Date.now() - 150 * 60000 },
  ];
  let unseen = alerts.length;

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

  const nearest = (p) => D.places.reduce((a, b) => (Math.hypot(p[0] - a[1], p[1] - a[2]) < Math.hypot(p[0] - b[1], p[1] - b[2]) ? a : b))[0];
  const hm = (s) => `${Math.floor(s / 3600) ? `${Math.floor(s / 3600)} h ` : ''}${Math.floor(s / 60) % 60} min`;
  const ago = (t) => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ${m % 60} min ago`; };
  const count = (s) => fleet.filter((v) => v.status === s).length;

  /* ---------- driving ---------- */
  function step(v, dt, now, quiet) {
    if (v.status === 'moving') {
      v.speed = v.kmh * (0.95 + 0.2 * Math.sin(v.d / 23 + v.kmh));
      const px = ((v.speed / 3600) * SPEEDUP / D.kmPerPx) * dt;
      v.d += v.dir * px; v.odo += px * D.kmPerPx; day.km += px * D.kmPerPx; day.moving += dt * SPEEDUP;
      const a = v.from * v.path.len, b = v.to * v.path.len;
      if (v.d <= a || v.d >= b) { v.d = Math.max(a, Math.min(b, v.d)); v.dir *= -1; v.status = 'stationary'; v.wait = 7; }
    } else {
      v.speed = 0;
      if (v.status === 'idling') day.idle += dt * SPEEDUP; else day.parked += dt * SPEEDUP;
      if (v.kmh && v.wait > 0) { v.wait -= dt; if (v.wait <= 0) v.status = 'moving'; }
    }
    v.p = v.path.at(v.d);
    const a = v.path.at(v.d - 2.5 * v.dir), b = v.path.at(v.d + 2.5 * v.dir);
    const want = (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI;
    if (v.heading === null) v.heading = want;
    v.heading += (((want - v.heading + 540) % 360) - 180) * Math.min(1, dt * 5);
    for (const [name, x, y, r] of D.zones) {
      const inNow = Math.hypot(v.p[0] - x, v.p[1] - y) < r;
      if (inNow === v.inside.has(name)) continue;
      if (inNow) v.inside.add(name); else v.inside.delete(name);
      if (!quiet) alert(v, `${inNow ? 'Entered' : 'Left'} zone: ${name}`, 'zone');
    }
    if (!quiet && v.speed > LIMIT && now - v.sped > 30000) { v.sped = now; day.speeding++; alert(v, `Speeding: ${Math.round(v.speed)} km/h (limit ${LIMIT})`, 'speed'); }
  }
  const ICON = { speed: D.ui.speed, zone: D.ui.zone, alarm: D.ui.alarm, info: D.ui.share };
  function toast(title, text, kind) {
    const el = document.createElement('div');
    el.className = `toast a-${kind}`;
    el.innerHTML = `${ICON[kind]}<span><b>${title}</b><small>${text}</small></span>`;
    toasts.prepend(el);
    while (toasts.children.length > (phone.matches ? 1 : 2)) toasts.lastChild.remove();
    setTimeout(() => { el.classList.add('is-gone'); setTimeout(() => el.remove(), 400); }, 5200);
  }
  function alert(v, text, kind) {
    alerts.unshift({ name: v.name, text, kind, at: Date.now() });
    alerts.length = Math.min(alerts.length, 12);
    if (view === 'alerts') render(); else unseen++;
    toast(v.name, text, kind);
  }

  /* ---------- panel: the app's Dashboard, Vehicles, vehicle details and Alerts ---------- */
  let view = 'dash', filter = 'all', sel = null, follow = false, small = false;
  const head = (h, sub) => `<div class="ph"><div><h3 tabindex="-1">${h}</h3><p data-k="sub">${sub}</p></div><button type="button" class="ib cyc" data-do="size" aria-label="Make the panel smaller or bigger">${small ? D.ui.up : D.ui.down}</button></div>`;
  const pill = (s) => `<span class="pill s-${s}">${D.ui[s]}${LABEL[s]}</span>`;
  const VIEWS = {
    dash: () => {
      const card = (k, l, n) => `<button type="button" class="card s-${k}" data-filter="${LABEL[k] ? k : 'all'}">${D.ui[k]}<span>${l}</span><b data-k="${k}">${n}</b></button>`;
      const met = (k, l, note, cls = '') => `<div class="met ${cls}"><span>${l}</span><b data-k="${k}"></b><small data-k="${k}N">${note}</small></div>`;
      return `${head('All devices statuses', '')}<div class="pb"><div class="cards">${card('online', 'Online', 7)}${card('offline', 'Offline', 0)}${card('stationary', 'Stationary', 0)}${card('idling', 'Idling', 0)}${card('moving', 'Moving', 0)}${card('alarm', 'Alarms', 0)}</div>
        <div class="sec"><h4>Fleet activity</h4><span>Last 24 hours</span></div>
        <div class="mets">${met('mv', 'Moving time', '')}${met('km', 'Distance', 'All vehicles')}${met('idle', 'Idle time', '')}${met('sp', 'Speeding events', `Over ${LIMIT} km/h`, 'warn')}</div></div>`;
    },
    vehicles: () => {
      const q = search.value.trim().toLowerCase().replace(/\W/g, '');
      const list = fleet.filter((v) => (filter === 'all' || v.status === filter) && v.name.toLowerCase().replace(/\W/g, '').includes(q));
      const f = (k, l) => `<button type="button" data-filter="${k}" aria-pressed="${filter === k}">${l}</button>`;
      return `${head('Vehicles', '')}<div class="pb"><div class="filters">${f('all', 'All')}${f('moving', 'Moving')}${f('idling', 'Idling')}${f('stationary', 'Stationary')}</div>
        <div class="rows">${list.map((v) => `<button type="button" class="row s-${v.status}" data-open="${v.name}"><svg viewBox="0 0 64 64" aria-hidden="true">${D.icons[v.kind]}</svg><span><b>${v.name}</b><small data-k="near ${v.name}"></small></span><em data-k="spd ${v.name}"></em>${D.ui.chev}</button>`).join('') || '<p class="empty">No vehicles here right now.</p>'}</div></div>`;
    },
    detail: () => `<div class="ph dh"><h3 tabindex="-1">${sel.name}</h3>${pill(sel.status)}<button type="button" class="ib fol" data-do="follow" aria-pressed="${follow}" aria-label="Follow on map">${D.ui.follow}</button><button type="button" class="ib" data-do="close" aria-label="Back to vehicles">${D.ui.x}</button></div>
      <div class="pb"><div class="big"><div><span>Speed</span><b><i data-k="speed"></i> <small>km/h</small></b></div><div><span>Ignition</span><b>${sel.status === 'stationary' ? 'Off' : 'On'}</b></div><div><span>Updated</span><b>2 s <small>ago</small></b></div></div>
        <button type="button" class="share" data-do="share">${D.ui.share}Share live location</button>
        <dl><div><dt>Address</dt><dd data-k="addr"></dd></div><div><dt>Driver</dt><dd>${sel.driver}</dd></div><div><dt>Odometer</dt><dd data-k="odo"></dd></div><div><dt>Heading</dt><dd data-k="hdg"></dd></div><div><dt>Tracker</dt><dd>WeTrack Lite</dd></div></dl></div>`,
    alerts: () => `${head('Alerts', 'Demo Fleet')}<div class="pb"><div class="rows">${alerts.map((a) => `<button type="button" class="row al a-${a.kind}" data-open="${a.name}">${ICON[a.kind]}<span><b>${a.name}</b><small>${a.text}</small></span><em>${ago(a.at)}</em></button>`).join('')}</div></div>`,
  };
  let sig = '';
  const signature = () => `${view}|${filter}|${sel && sel.name}|${view === 'detail' ? sel.status : view === 'vehicles' ? fleet.map((v) => v.status).join() : ''}`;
  function render(focus) {
    if (view === 'detail' && !sel) view = 'vehicles';
    if (view === 'alerts') unseen = 0;
    const body = panel.querySelector('.pb'), keep = sig.split('|')[0] === view && body ? body.scrollTop : 0;
    // keep the keyboard where it was when a list refreshes by itself
    const on = panel.contains(document.activeElement) ? document.activeElement : null;
    const again = on && ['open', 'filter', 'do'].map((k) => on.dataset[k] && `[data-${k}="${on.dataset[k]}"]`).find(Boolean);
    panel.innerHTML = VIEWS[view]();
    panel.classList.toggle('is-small', small);
    panel.querySelector('.pb').scrollTop = keep;
    if (on) ((!focus && again && panel.querySelector(again)) || panel.querySelector('h3')).focus({ preventScroll: true });
    sig = signature();
    root.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === (view === 'detail' ? 'vehicles' : view))));
    $('.live__title').textContent = { dash: 'Dashboard', alerts: 'Alerts' }[view] || 'Vehicles';
    refresh();
  }
  const put = (k, t) => { const el = panel.querySelector(`[data-k="${k}"]`); if (el && el.textContent !== t) el.textContent = t; };
  function refresh() {
    if (sig !== signature()) return render();
    if (view === 'dash') {
      put('sub', `${fleet.length} vehicles · ${count('moving')} moving · ${count('stationary')} parked`);
      for (const s in LABEL) put(s, String(count(s)));
      put('mv', hm(day.moving)); put('mvN', `About ${hm(day.moving / fleet.length)} per vehicle`);
      put('km', `${Math.round(day.km)} km`); put('idle', hm(day.idle)); put('idleN', `About ${((day.idle / 3600) * 3).toFixed(1)} L of diesel at 3 L/h`); put('sp', String(day.speeding));
    } else if (view === 'vehicles') {
      put('sub', `${fleet.length} vehicles`);
      for (const v of fleet) { put(`near ${v.name}`, nearest(v.p)); put(`spd ${v.name}`, v.status === 'moving' ? `${Math.round(v.speed)} km/h` : LABEL[v.status]); }
    } else if (view === 'detail') {
      put('speed', String(Math.round(sel.speed))); put('addr', `Near ${nearest(sel.p)}`); put('odo', `${Math.floor(sel.odo).toLocaleString('en-GB')} km`); put('hdg', `${Math.round((sel.heading % 360 + 360) % 360)}°`);
    }
    for (const v of fleet) for (const el of [v.pin, v.chip]) el.dataset.s = v.status;
    const n = $('.live__badge'); n.textContent = unseen; n.hidden = !unseen;
    $('.live__clock b').textContent = new Date().toLocaleTimeString('en-GB');
  }
  function open(v) {
    sel = v; follow = !!v; view = v ? 'detail' : 'vehicles'; centre = null; zoom = null; if (v) small = phone.matches;
    for (const x of fleet) { x.pin.classList.toggle('is-on', x === v); x.chip.setAttribute('aria-pressed', String(x === v)); }
    render(true); settle();
  }
  const go = (to) => { if (sel) { sel = null; for (const x of fleet) { x.pin.classList.remove('is-on'); x.chip.setAttribute('aria-pressed', 'false'); } } follow = false; view = to; small = false; render(); settle(); };

  /* ---------- camera ---------- */
  let cam = null, zoom = null, centre = null; // zoom / centre: chosen with the buttons or by dragging; null = automatic
  const free = () => { // the part of the map not covered by the panel, header or menu
    const w = map.clientWidth, h = map.clientHeight;
    return phone.matches ? { x0: 0, x1: w, y0: 112, y1: h - panel.offsetHeight - 74 } : { x0: 344, x1: w, y0: 0, y1: h };
  };
  const cover = () => Math.max(map.clientWidth / D.w, map.clientHeight / D.h, phone.matches ? 1.25 : 0);
  function target() {
    const w = map.clientWidth, h = map.clientHeight, f = free();
    const z = Math.max(cover(), zoom || (sel && follow ? 1.6 : 0));
    const c = sel && follow ? sel.p : centre || (phone.matches ? [900, 400] : [975, D.h * 0.5]);
    const fx = (f.x0 + f.x1) / 2, fy = (f.y0 + f.y1) / 2;
    return { z, ox: Math.min(0, Math.max(w - D.w * z, fx - c[0] * z)), oy: Math.min(0, Math.max(h - D.h * z, fy - c[1] * z)) };
  }
  let lastPx = 0;
  function draw(dt) {
    const t = target(), k = cam && !still.matches ? 1 - Math.exp(-dt * 5) : 1;
    if (!cam) cam = t;
    else {
      // glide the zoom around the middle of the free area, so nothing swims sideways
      const z = cam.z + (t.z - cam.z) * k;
      cam = { z, ox: cam.ox + (t.ox - cam.ox) * k, oy: cam.oy + (t.oy - cam.oy) * k };
      cam.ox = Math.min(0, Math.max(map.clientWidth - D.w * z, cam.ox)); cam.oy = Math.min(0, Math.max(map.clientHeight - D.h * z, cam.oy));
    }
    world.style.transform = `translate(${cam.ox}px, ${cam.oy}px) scale(${cam.z / 2})`;
    const px = iconPx(BASE_ZOOM + Math.log2(cam.z));
    if (px !== lastPx) { lastPx = px; pins.style.setProperty('--vs', `${px}px`); }
    for (const v of fleet) {
      v.x = cam.ox + v.p[0] * cam.z; v.y = cam.oy + v.p[1] * cam.z;
      v.pin.style.transform = `translate(${v.x}px, ${v.y}px)`;
      v.icon.style.transform = `rotate(${v.heading}deg)`;
    }
    labels();
  }
  // vehicles close together share one label ("LORRY 05 +1"), like the app
  const RANK = { moving: 0, idling: 1, stationary: 2 };
  function labels() {
    const order = [...fleet].sort((a, b) => (b === sel) - (a === sel) || RANK[a.status] - RANK[b.status]);
    const lead = [];
    for (const v of order) {
      const l = lead.find((o) => Math.abs(o.x - v.x) < 72 && Math.abs(o.y - v.y) < 22);
      if (l) { l.more++; v.more = -1; } else { v.more = 0; lead.push(v); }
    }
    for (const v of fleet) {
      if (v.more === v.shown) continue;
      v.shown = v.more; v.label.hidden = v.more < 0; v.label.textContent = v.name + (v.more > 0 ? ` +${v.more}` : '');
    }
  }
  const settle = () => { if (still.matches || !raf) { cam = null; draw(0); } };

  /* ---------- vehicles on the map, and the phone chips ---------- */
  for (const v of fleet) {
    v.path = makePath(D.routes[v.route]);
    v.d = v.at * v.path.len; v.status = v.status || 'moving'; v.wait = v.status === 'idling' ? 14 : 0;
    v.speed = 0; v.heading = null; v.inside = new Set(); v.sped = -1e9;
    v.pin = document.createElement('button');
    v.pin.type = 'button'; v.pin.className = 'pin'; v.pin.tabIndex = -1; v.pin.setAttribute('aria-hidden', 'true');
    v.pin.innerHTML = `<span class="pin__label">${v.name}</span><svg viewBox="0 0 64 64">${D.icons[v.kind]}</svg>`;
    [v.label, v.icon] = v.pin.children;
    v.pin.addEventListener('click', () => open(v));
    pins.append(v.pin);
    v.chip = document.createElement('button');
    v.chip.type = 'button'; v.chip.className = 'vchip'; v.chip.setAttribute('aria-pressed', 'false');
    v.chip.innerHTML = `${D.ui.moving}${v.name}`;
    v.chip.addEventListener('click', () => open(sel === v ? null : v));
    chips.append(v.chip);
  }

  /* ---------- buttons ---------- */
  root.querySelectorAll('[data-ui]').forEach((el) => el.insertAdjacentHTML('afterbegin', D.ui[el.dataset.ui]));
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.view) go(d.view);
    else if (d.open) open(fleet.find((v) => v.name === d.open));
    else if (d.filter) { filter = d.filter; if (view === 'vehicles') render(); else go('vehicles'); }
    else if (d.do === 'close') go('vehicles');
    else if (d.do === 'follow') { follow = !follow; if (!follow) centre = [...sel.p]; render(); settle(); }
    else if (d.do === 'size') { small = !small; render(); settle(); }
    else if (d.do === 'share') toast('Share live location', 'In your account, this makes a link your customer can open.', 'info');
    else if (d.do === 'all') { follow = false; centre = null; zoom = null; if (view === 'detail') render(); settle(); }
    else if (d.do === 'in' || d.do === 'out') { zoom = Math.max(cover(), Math.min(2.4, (zoom || target().z) * (d.do === 'in' ? 1.35 : 1 / 1.35))); if (!follow && !centre) { const f = free(); centre = [((f.x0 + f.x1) / 2 - cam.ox) / cam.z, ((f.y0 + f.y1) / 2 - cam.oy) / cam.z]; } settle(); }
  });
  search.addEventListener('input', () => { filter = 'all'; if (view === 'vehicles') render(); else go('vehicles'); });
  // drag the map with a mouse (on phones a swipe keeps scrolling the page)
  map.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button || e.target.closest('button, input, a, .live__panel, .live__top')) return;
    const from = { x: e.clientX, y: e.clientY, ox: cam.ox, oy: cam.oy }; let on = false;
    const move = (m) => {
      if (!on && Math.hypot(m.clientX - from.x, m.clientY - from.y) < 4) return;
      if (!on) { on = true; zoom = cam.z; if (follow) { follow = false; render(); } map.classList.add('is-drag'); }
      const f = free(), z = cam.z, w = map.clientWidth, h = map.clientHeight;
      const ox = Math.min(0, Math.max(w - D.w * z, from.ox + m.clientX - from.x)), oy = Math.min(0, Math.max(h - D.h * z, from.oy + m.clientY - from.y));
      centre = [((f.x0 + f.x1) / 2 - ox) / z, ((f.y0 + f.y1) / 2 - oy) / z]; cam = { z, ox, oy };
      if (!raf) draw(0);
    };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); map.classList.remove('is-drag'); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
    e.preventDefault();
  });

  let raf = 0, last = 0, lastPanel = 0, shown = false;
  function frame(now) {
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    for (const v of fleet) step(v, dt, now, false);
    draw(dt);
    if (now - lastPanel > 500) { lastPanel = now; refresh(); }
    raf = requestAnimationFrame(frame);
  }
  const run = () => {
    const on = shown && !still.matches && !document.hidden;
    if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  $('.live__clock small').textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  for (const v of fleet) step(v, 0, 0, true);
  render(); draw(0);
  new IntersectionObserver((e) => { shown = e[0].isIntersecting; run(); }, { rootMargin: '80px' }).observe(map);
  document.addEventListener('visibilitychange', run);
  still.addEventListener('change', run);
  new ResizeObserver(() => { cam = null; draw(0); }).observe(map);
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

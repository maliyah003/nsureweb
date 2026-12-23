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

// ---------- Hero video: autoplay silently, never show a play button ----------
(() => {
  const video = document.querySelector('.hero__video');
  if (!video) return;
  video.muted = true;            // must be muted for mobile autoplay
  video.playsInline = true;
  video.controls = false;

  // Only reveal the video once frames are actually playing; until then the
  // poster image behind it shows. If autoplay is blocked it simply stays hidden.
  video.addEventListener('playing', () => video.classList.add('is-playing'));

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const apply = () => {
    if (mq.matches) {
      video.pause();
      video.classList.remove('is-playing');
    } else {
      const p = video.play();
      if (p && p.catch) p.catch(() => video.classList.remove('is-playing'));
    }
  };
  apply();
  mq.addEventListener('change', apply);
})();

// ---------- Footer year ----------
(() => {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
})();

// ---------- Phones: call bar, hidden over the hero, the live demo and next to the big call button ----------
(() => {
  const bar = document.querySelector('.callbar');
  if (!bar) return;
  const seen = new Set();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
    bar.classList.toggle('is-on', seen.size === 0);
  });
  document.querySelectorAll('.hero, .page-hero, .live, .cta').forEach((el) => io.observe(el));
})();

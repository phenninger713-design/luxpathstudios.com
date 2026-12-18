// Home page effects: device tilt, reveals, shelf arrows, the category lamp, lit statements and the logo film.
// Stores nothing and sends nothing.
(() => {
  const root = document.documentElement; root.classList.add('js');
  setTimeout(() => document.querySelector('h1').classList.add('done'), 2200);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* device tilts toward the pointer; the glare slides across the glass */
  const device = document.getElementById('device'), hero = document.getElementById('hero');
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      device.style.setProperty('--ry', (-18 + x * 26).toFixed(1) + 'deg');
      device.style.setProperty('--rx', (8 - y * 16).toFixed(1) + 'deg');
      device.style.setProperty('--gx', (30 + x * 80).toFixed(0) + '%');
    });
    hero.addEventListener('pointerleave', () => { device.style.removeProperty('--ry'); device.style.removeProperty('--rx'); });
  }

  /* reveal */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  /* shelves: arrow buttons */
  document.querySelectorAll('.shelf').forEach(s => {
    const rail = s.querySelector('.rail'), btns = s.querySelectorAll('.arrows button');
    if (!btns.length) return;
    const sync = () => {
      btns[0].disabled = rail.scrollLeft < 4;
      btns[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
      s.querySelector('.arrows').hidden = rail.scrollWidth <= rail.clientWidth + 4;
    };
    btns.forEach(b => b.addEventListener('click', () => rail.scrollBy({left: +b.dataset.dir * rail.clientWidth * .85, behavior: reduce ? 'auto' : 'smooth'})));
    rail.addEventListener('scroll', sync, {passive: true}); addEventListener('resize', sync); sync();
  });

  /* category bar: a lamp slides under the section you are reading */
  const seg = document.getElementById('seg'), pill = seg.querySelector('.pill');
  const links = [...seg.querySelectorAll('a')], targets = links.map(a => document.querySelector(a.getAttribute('href')));
  let current = -1;
  function setActive(i) {
    if (i === current) return; current = i;
    links.forEach((a, j) => a.setAttribute('aria-current', j === i ? 'true' : 'false'));
    if (i < 0) { pill.style.opacity = 0; return; }
    const a = links[i];
    pill.style.left = a.offsetLeft + 'px'; pill.style.width = a.offsetWidth + 'px'; pill.style.opacity = 1;
    const sl = a.offsetLeft - seg.clientWidth / 2 + a.offsetWidth / 2;
    seg.scrollTo({left: sl, behavior: reduce ? 'auto' : 'smooth'});
  }
  /* statements: each line lights up as it reaches the middle of the screen */
  const lines = [...document.querySelectorAll('#statements li')];
  function onScroll() {
    const mid = innerHeight * .45; let idx = -1;
    targets.forEach((t, i) => { if (t.getBoundingClientRect().top < mid) idx = i; });
    const lastBottom = targets[targets.length - 1].getBoundingClientRect().bottom;
    if (lastBottom < 120) idx = -1;
    setActive(idx);
    if (!reduce) lines.forEach(li => {
      const r = li.getBoundingClientRect(), c = r.top + r.height / 2;
      const d = Math.abs(c - innerHeight * .55) / (innerHeight * .45);
      li.style.setProperty('--l', Math.max(0, Math.min(1, 1.25 - d)).toFixed(3));
    });
  }
  let tick = false;
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { onScroll(); tick = false; }); } }, {passive: true});
  addEventListener('resize', () => { const i = current; current = -2; setActive(i); onScroll(); });
  onScroll();

  /* the logo film */
  const dlg = document.getElementById('film'), vid = dlg && dlg.querySelector('video');
  const open = document.getElementById('film-open');
  if (dlg && open && typeof dlg.showModal === 'function') {
    open.hidden = false;
    open.addEventListener('click', () => { dlg.showModal(); vid.currentTime = 0; const p = vid.play(); if (p) p.catch(() => {}); });
    dlg.querySelector('.close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => vid.pause());
  }
})();

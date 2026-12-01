// Home page logo animation. Plays once, silently, then rests on the final logo
// (unless the visitor has asked their device for less motion: then it waits for a tap).
// "Play with sound" replays it from the start with the piano. Stores and sends nothing.
(() => {
  const v = document.getElementById('hero-video');
  const b = document.getElementById('hero-sound');
  if (!v || !b) return;
  v.controls = false;          // without this script, the browser's own player shows instead
  b.hidden = false;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    v.muted = true;
    const p = v.play();
    if (p) p.catch(() => {});  // some browsers block even silent autoplay; the poster stays
  }
  b.addEventListener('click', () => {
    v.muted = false;
    v.currentTime = 0;
    const p = v.play();
    if (p) p.catch(() => { v.controls = true; });
    b.textContent = '↻ Play again with sound';
  });
})();

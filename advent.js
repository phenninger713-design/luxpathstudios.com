// The Advent Path's only script. It runs in your browser and sends nothing anywhere.
// It marks today, keeps later days folded until their date (with a Peek button),
// and remembers the lanterns you light in this browser only (localStorage, not a cookie).
// Without it, the page still shows every day.
(function () {
  const KEY = 'advent-2026-lit';
  const pad = (n) => String(n).padStart(2, '0');
  const now = new Date();
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  let lit;
  try { lit = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { lit = new Set(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...lit])); } catch { /* private window: lanterns last for this visit only */ } };

  const days = [...document.querySelectorAll('.adv-day')];
  const first = days[0].dataset.date;
  const last = days[days.length - 1].dataset.date;
  const during = today >= first && today <= last;

  function paintLanterns() {
    document.querySelectorAll('.adv-lantern').forEach((a) => {
      const d = a.dataset.date;
      a.classList.toggle('is-lit', lit.has(d));
      a.classList.toggle('is-today', d === today);
      a.classList.toggle('is-later', during && d > today);
    });
    const n = document.getElementById('adv-count');
    if (n) n.textContent = lit.size === 1 ? '1 lantern lit' : `${lit.size} lanterns lit`;
  }

  days.forEach((day) => {
    const d = day.dataset.date;
    const btn = day.querySelector('.adv-light');
    if (during && d > today) {
      day.classList.add('is-later');
      const body = day.querySelector('.adv-body');
      body.hidden = true;
      const note = document.createElement('p');
      note.className = 'adv-wait';
      note.textContent = `Opens on ${day.dataset.label}. `;
      const peek = document.createElement('button');
      peek.type = 'button';
      peek.textContent = 'Peek anyway';
      peek.addEventListener('click', () => { body.hidden = false; note.remove(); });
      note.append(peek);
      body.before(note);
    }
    if (d === today) day.classList.add('is-today');
    if (!btn || (during && d > today)) return;
    const label = () => { btn.textContent = lit.has(d) ? 'Lantern lit ✓' : 'Light this lantern'; btn.setAttribute('aria-pressed', String(lit.has(d))); };
    btn.hidden = false;
    label();
    btn.addEventListener('click', () => { lit.has(d) ? lit.delete(d) : lit.add(d); save(); label(); paintLanterns(); });
  });

  const todayDay = days.find((d) => d.dataset.date === today);
  const jump = document.getElementById('adv-today');
  if (jump && todayDay) {
    jump.hidden = false;
    jump.href = '#' + todayDay.id;
    jump.textContent = `Go to today: ${todayDay.querySelector('h3').textContent} →`;
  }
  paintLanterns();
})();

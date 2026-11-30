// Builds luxpathstudios.com from the apps' privacy and support drafts, so the site always
// says exactly what the drafts say. Run from this folder: node build.mjs
// Output goes to ./docs (GitHub Pages publishes main › /docs). Nothing here collects anything:
// no cookies, no analytics, no outside fonts or scripts. The one script, on the Advent page
// (advent.js), only remembers lit lanterns in the visitor's own browser and sends nothing.
import fs from 'node:fs';
import path from 'node:path';
import { YEAR, WEEKS, DAYS } from './advent.mjs';

const here = import.meta.dirname;
const out = path.join(here, 'docs');
const SUPPORT = 'support@luxpathstudios.com';
const PUBLISHED = process.env.PUBLISHED ?? 'November 2026';

const APPS = [
  {
    slug: 'seasoned-faith',
    name: 'Seasoned Faith',
    line: 'Answers to big questions about God, Jesus and the Bible, with short daily lessons and a place to shape your own story.',
    draft: path.join(here, '..', 'Seasoned Faith', 'docs', 'Privacy policy and support — draft.md'),
    icon: path.join(here, '..', 'Seasoned Faith', 'assets', 'images', 'icon.png'),
    color: '#2F6F8F',
    dark: '#8DBFD6',
  },
  {
    slug: 'worship-path',
    name: 'Worship Path',
    line: 'Learn to pray out loud, in your own words, with four simple steps.',
    draft: path.join(here, '..', 'Worship Path', 'docs', 'Privacy policy and support — draft.md'),
    icon: path.join(here, '..', 'Worship Path', 'assets', 'images', 'icon.png'),
    color: '#3A6B57',
    dark: '#8FC2AA',
  },
  {
    slug: 'gospel-seed',
    name: 'Gospel Seed',
    line: 'Everything Jesus said and did, one short lesson at a time, through the four Gospels.',
    // The project folder still has the working name, The Good News.
    draft: path.join(here, '..', 'The Good News', 'docs', 'Privacy policy and support — draft.md'),
    icon: path.join(here, '..', 'The Good News', 'assets', 'images', 'icon.png'),
    color: '#5B4B8A',
    dark: '#B8A9E3',
  },
];

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fill = (t) =>
  t
    .replace(/\[support email\]/g, SUPPORT)
    .replace(/\[date published\]/g, PUBLISHED)
    .replace(/\*\*\[connect email\]\*\*/g, 'the church’s connection inbox')
    .replace(/\[connect email\]/g, 'the church’s connection inbox');
const inline = (t) =>
  esc(fill(t))
    .replace(new RegExp(SUPPORT.replace(/\./g, '\\.'), 'g'), `<a href="mailto:${SUPPORT}">${SUPPORT}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => `<a href="${href === 'privacy' ? '../privacy/' : href}">${label}</a>`);

/** The small set of Markdown the drafts use: headings, paragraphs, bullet lists, bold, italic, links. */
function markdown(md) {
  const lines = md.split('\n');
  const html = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim() || /^---+$/.test(l.trim())) { i++; continue; }
    const h = l.match(/^(#{1,3}) (.*)$/);
    if (h) { html.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    if (l.startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].startsWith('- ')) items.push(lines[i++].slice(2));
      html.push('<ul>' + items.map((x) => `<li>${inline(x)}</li>`).join('') + '</ul>');
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,3} |- |---)/.test(lines[i])) para.push(lines[i++]);
    html.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return html.join('\n');
}

/** Splits a draft into its two pages (each starts at "## Page N: …" and its own "# " title). */
function pages(draft) {
  const md = fs.readFileSync(draft, 'utf8').replace(/\r\n/g, '\n');
  const part = (n) => {
    const start = md.indexOf(`## Page ${n}:`);
    if (start < 0) throw new Error(`No "## Page ${n}:" in ${draft}`);
    const end = n === 1 ? md.indexOf('## Page 2:') : md.length;
    const body = md.slice(start, end).split('\n').slice(1).join('\n');
    return body.replace(/\n---\s*$/, '');
  };
  return { privacy: part(1), support: part(2) };
}

function page({ title, description, body, color, dark, depth }) {
  const up = depth ? '../'.repeat(depth) : './';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="stylesheet" href="${up}style.css">
<style>:root{--brand:${color}}@media (prefers-color-scheme: dark){:root{--brand:${dark}}}</style>
</head>
<body>
<header class="top"><a class="home" href="${up}">Lux Path Studios</a></header>
<main>
${body}
</main>
<footer>
<p>Lux Path Studios · <a href="mailto:${SUPPORT}">${SUPPORT}</a></p>
<p>No accounts, no ads, no tracking. This site sets no cookies and collects nothing.</p>
</footer>
</body>
</html>
`;
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'images'), { recursive: true });
fs.copyFileSync(path.join(here, 'style.css'), path.join(out, 'style.css'));
fs.writeFileSync(path.join(out, 'CNAME'), 'luxpathstudios.com\n');

for (const app of APPS) {
  fs.copyFileSync(app.icon, path.join(out, 'images', `${app.slug}.png`));
  const { privacy, support } = pages(app.draft);
  for (const [kind, md] of [['privacy', privacy], ['support', support]]) {
    const dir = path.join(out, app.slug, kind);
    fs.mkdirSync(dir, { recursive: true });
    const nav = `<p class="crumbs"><a href="../../">Home</a> › ${esc(app.name)} › <a href="../privacy/">Privacy</a> · <a href="../support/">Support</a></p>`;
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      page({
        title: `${app.name}: ${kind === 'privacy' ? 'Privacy Policy' : 'Support'}`,
        description: kind === 'privacy' ? `${app.name} collects nothing. No accounts, ads or tracking.` : `Help with ${app.name}.`,
        body: nav + '\n' + markdown(md),
        color: app.color,
        dark: app.dark,
        depth: 2,
      }),
    );
  }
}

const cards = APPS.map(
  (a) => `<section class="app" style="--light:${a.color};--dark:${a.dark}">
<img src="images/${a.slug}.png" alt="" width="88" height="88">
<div>
<h2>${esc(a.name)}</h2>
<p>${esc(a.line)}</p>
<p class="soon">Coming soon to the App Store and Google Play.</p>
<p class="links"><a href="${a.slug}/privacy/">Privacy policy</a> · <a href="${a.slug}/support/">Support</a></p>
</div>
</section>`,
).join('\n');

// The Advent Path: one page, one section per day. Works without its script; the script only
// marks today, folds later days and remembers lit lanterns in the visitor's browser.
const dayDate = (d) => new Date(`${YEAR}-${d.date}T12:00:00Z`);
const longDate = (d) => dayDate(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
const shortDate = (d) => dayDate(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
const iso = (d) => `${YEAR}-${d.date}`;
const lantern = '<svg viewBox="0 0 24 32" aria-hidden="true"><path class="lf" d="M12 9c3 4 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10z"/><path class="lc" d="M8 4h8M12 1v3M6 6h12l1 22H5z"/></svg>';
const weekOrder = Object.keys(WEEKS);

const strip = weekOrder
  .map((w) => {
    const items = DAYS.filter((d) => d.week === w)
      .map((d) => `<li><a class="adv-lantern" data-date="${iso(d)}" href="#d-${d.date}" title="Day ${DAYS.indexOf(d) + 1}: ${esc(d.title)}">${lantern}<span>${dayDate(d).getUTCDate()}</span></a></li>`)
      .join('');
    return `<li class="adv-wk"><span>${esc(WEEKS[w].name)}</span><ol>${items}</ol></li>`;
  })
  .join('');

const weeksHtml = weekOrder
  .map((w, wi) => {
    const wk = WEEKS[w];
    const days = DAYS.filter((d) => d.week === w)
      .map((d) => {
        const n = DAYS.indexOf(d) + 1;
        return `<article class="adv-day" id="d-${d.date}" data-date="${iso(d)}" data-label="${shortDate(d)}">
<p class="adv-when"><span>Day ${n}</span> · <time datetime="${iso(d)}">${longDate(d)}</time></p>
<h3>${esc(d.title)}</h3>
<div class="adv-body">
<blockquote class="adv-verse${d.jesus ? ' adv-jesus' : ''}"><p>${esc(d.text)}</p><cite>${esc(d.ref)} (WEB)</cite></blockquote>
<p>${esc(d.thought)}</p>
<p><strong>Do together:</strong> ${esc(d.together)}</p>
<p><strong>Sing:</strong> ${esc(d.carol)}</p>
<button class="adv-light" type="button" hidden>Light this lantern</button>
</div>
</article>`;
      })
      .join('\n');
    const label = w === 'christmas' ? 'Christmas Day' : `Week ${wi + 1}`;
    return `<section class="adv-week" id="${w}">
<h2><span>${label}</span> ${esc(wk.name)}</h2>
<p class="adv-wkline">${esc(wk.candle)} · ${esc(wk.line)}</p>
${days}
</section>`;
  })
  .join('\n');

fs.mkdirSync(path.join(out, 'advent'), { recursive: true });
fs.copyFileSync(path.join(here, 'advent.js'), path.join(out, 'advent', 'advent.js'));
fs.writeFileSync(
  path.join(out, 'advent', 'index.html'),
  page({
    title: `The Advent Path ${YEAR} · Lux Path Studios`,
    description: 'One lantern a day to Christmas: a Bible verse, a short thought, something to do as a family and a carol to sing.',
    body: `<p class="crumbs"><a href="../">Home</a> › The Advent Path</p>
<div class="adv-hero">
<h1>The Advent Path</h1>
<p class="lead">One lantern a day from ${shortDate(DAYS[0])} to Christmas. Each day has a Bible verse, a short thought, something to do together and a carol to sing. About five minutes, around the table or at bedtime.</p>
<p class="adv-quote">“Your word is a lamp to my feet, and a light for my path.” <cite>Psalm 119:105</cite></p>
<p><a id="adv-today" class="adv-go" href="#hope" hidden>Go to today</a></p>
</div>
<nav class="adv-strip" aria-label="All ${DAYS.length} days"><p id="adv-count" class="adv-count"></p><ol>${strip}</ol></nav>
${weeksHtml}
<p class="adv-note">Bible verses are from the World English Bible, which is in the public domain. Lanterns you light are remembered only in this browser; nothing is sent anywhere.</p>
<script src="advent.js" defer></script>`,
    color: '#5B4B8A',
    dark: '#B8A9E3',
    depth: 1,
  }),
);

// The home page shows the Advent banner from mid-November to Epiphany (6 January). Rebuild after
// that and it disappears by itself; the Advent page stays up.
const built = new Date();
const monthDay = (built.getMonth() + 1) * 100 + built.getDate();
const adventBanner =
  monthDay >= 1115 || monthDay <= 106
    ? `<a class="adv-banner" href="advent/">${lantern}<span><strong>The Advent Path is here.</strong> One lantern a day to Christmas: a verse, a thought, something to do together and a carol. Walk it with your family →</span></a>`
    : '';

fs.writeFileSync(
  path.join(out, 'index.html'),
  page({
    title: 'Lux Path Studios',
    description: 'Free, private apps that help people pray, grow in faith and share it with others.',
    body: `<h1>Lux Path Studios</h1>
<p class="lead">Free, private apps that help people pray, grow in faith and share it with others. No accounts, no ads and no tracking: what you write stays on your phone.</p>
${adventBanner}
${cards}
<p>Questions? Email <a href="mailto:${SUPPORT}">${SUPPORT}</a>.</p>`,
    color: '#2F6F8F',
    dark: '#8DBFD6',
    depth: 0,
  }),
);

fs.writeFileSync(
  path.join(out, '404.html'),
  page({
    title: 'Page not found · Lux Path Studios',
    description: 'Page not found.',
    body: '<h1>Page not found</h1><p><a href="/">Go to the home page</a></p>',
    color: '#2F6F8F',
    dark: '#8DBFD6',
    depth: 0,
  }).replace('href="./style.css"', 'href="/style.css"').replace('href="./">Lux', 'href="/">Lux'),
);

console.log('Built', path.relative(here, out), 'with', APPS.length * 2 + 3, 'pages', adventBanner ? '(Advent banner on the home page).' : '(no Advent banner this time of year).');

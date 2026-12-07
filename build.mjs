// Builds luxpathstudios.com from the apps' privacy and support drafts, so the site always
// says exactly what the drafts say. Run from this folder: node build.mjs
// Output goes to ./docs (GitHub Pages publishes main › /docs). Nothing here collects anything:
// no cookies, no analytics, no outside fonts or scripts. The home page has two small scripts:
// today.js picks today's verse and question from the list in today.mjs, and hero.js plays the logo
// animation once (silently) and adds the "Play with sound" button. Neither stores or sends anything.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { VERSES, QUESTIONS } from './today.mjs';

const here = import.meta.dirname;
const out = path.join(here, 'docs');
// Version tags: change whenever the file changes, so browsers fetch the new copy right away
// instead of a saved one (GitHub Pages lets browsers keep files for 10 minutes).
const version = (file) => createHash('sha1').update(fs.readFileSync(path.join(here, file))).digest('hex').slice(0, 8);
const CSS_V = version('style.css'), HERO_V = version('hero.js');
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

// Pages that are up but not linked from the home page yet, and that search engines are asked to skip.
// At launch, also add the app to the home page's cards.
const UNLISTED = [
  {
    slug: 'lumen',
    name: 'LUMEN Chess',
    color: '#7A5A12',
    dark: '#E5B95C',
    // The app shows this same privacy policy in Settings › Privacy.
    files: {
      privacy: path.join(here, '..', 'LUMEN', 'LumenChess', 'LumenChess', 'PrivacyPolicy.md'),
      support: path.join(here, '..', 'LUMEN', 'docs', 'legal', 'support.md'),
      terms: path.join(here, '..', 'LUMEN', 'docs', 'legal', 'terms-of-use.md'),
    },
  },
];
const KINDS = { privacy: 'Privacy Policy', support: 'Support', terms: 'Terms of Use' };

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
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => `<a href="${KINDS[href] ? `../${href}/` : href}">${label}</a>`);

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

function page({ title, description, body, color, dark, depth, unlisted }) {
  const up = depth ? '../'.repeat(depth) : './';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">${unlisted ? '\n<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="${up}favicon.ico" sizes="any">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<link rel="manifest" href="${up}site.webmanifest">
<meta name="theme-color" content="#121A30">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lux Path Studios">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="https://luxpathstudios.com/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${up}style.css?v=${CSS_V}">
<style>:root{--brand:${color}}@media (prefers-color-scheme: dark){:root{--brand:${dark}}}</style>
</head>
<body>
<header class="top"><a class="home" href="${up}"><picture><source srcset="${up}logo-dark.png" media="(prefers-color-scheme: dark)"><img class="logo" src="${up}logo-light.png" alt="Lux Path Studios" width="187" height="60"></picture></a></header>
<main>
${body}
</main>
<footer>
<p>Lux Path Studios · <a href="mailto:${SUPPORT}">${SUPPORT}</a></p>
<p>This site sets no cookies and collects nothing.</p>
</footer>
</body>
</html>
`;
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'images'), { recursive: true });
fs.copyFileSync(path.join(here, 'style.css'), path.join(out, 'style.css'));
fs.writeFileSync(path.join(out, 'CNAME'), 'luxpathstudios.com\n');

// Brand files: the logo (light and dark), the favicon set and the link-preview image.
// Sources come from the Lux Path brand kit (Downloads › Lux-Path-Studios-Brand-Kit-2026).
fs.copyFileSync(path.join(here, 'favicon.svg'), path.join(out, 'favicon.svg'));
for (const f of ['favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'og-image.png', 'logo-light.png', 'logo-dark.png',
                 'logo-animation.mp4', 'logo-animation-poster.jpg']) {
  fs.copyFileSync(path.join(here, 'brand', f), path.join(out, f));
}
fs.copyFileSync(path.join(here, 'hero.js'), path.join(out, 'hero.js'));
fs.writeFileSync(path.join(out, 'site.webmanifest'), JSON.stringify({
  name: 'Lux Path Studios', short_name: 'Lux Path', theme_color: '#121A30', background_color: '#121A30', display: 'browser',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
}, null, 2) + '\n');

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

for (const app of UNLISTED) {
  const links = { privacy: 'Privacy', support: 'Support', terms: 'Terms' };
  const nav = `<p class="crumbs"><a href="../../">Home</a> › ${esc(app.name)} › ${Object.keys(app.files).map((k) => `<a href="../${k}/">${links[k]}</a>`).join(' · ')}</p>`;
  for (const [kind, file] of Object.entries(app.files)) {
    const dir = path.join(out, app.slug, kind);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      page({
        title: `${app.name}: ${KINDS[kind]}`,
        description: kind === 'privacy' ? `${app.name} collects nothing. No accounts, ads or tracking.` : kind === 'support' ? `Help with ${app.name}.` : `The terms of use for ${app.name}.`,
        body: nav + '\n' + markdown(fs.readFileSync(file, 'utf8')),
        color: app.color,
        dark: app.dark,
        depth: 2,
        unlisted: true,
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

// Today's light: the page shows the first verse and question; today.js swaps in the day's pair.
// The pick is days since 1 Jan 2000 (the visitor's own date), so it changes at their midnight.
fs.writeFileSync(
  path.join(out, 'today.js'),
  `// Picks today's verse and question for the home page. Stores nothing and sends nothing.
// Built from today.mjs by build.mjs; edit that file, not this one.
(function () {
  var V = ${JSON.stringify(VERSES)};
  var Q = ${JSON.stringify(QUESTIONS)};
  var now = new Date();
  var day = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2000, 0, 1)) / 86400000);
  var v = V[day % V.length], q = Q[day % Q.length];
  var box = document.getElementById('today');
  if (!box) return;
  box.querySelector('.today-verse').classList.toggle('is-jesus', !!v.jesus);
  document.getElementById('today-text').textContent = v.text;
  document.getElementById('today-ref').textContent = v.ref + ' (WEB)';
  document.getElementById('today-q').textContent = q;
  document.getElementById('today-date').textContent = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
})();
`,
);
const v0 = VERSES[0];
const today = `<section class="today" id="today" aria-labelledby="today-h">
<p class="today-label"><span id="today-h">Today’s light</span> <span id="today-date"></span></p>
<blockquote class="today-verse${v0.jesus ? ' is-jesus' : ''}"><p id="today-text">${esc(v0.text)}</p><cite id="today-ref">${esc(v0.ref)} (WEB)</cite></blockquote>
<p class="today-q"><strong>For the table tonight:</strong> <span id="today-q">${esc(QUESTIONS[0])}</span></p>
<p class="today-note">A new verse and question every day. Jesus’ own words are in red.</p>
</section>`;

fs.writeFileSync(
  path.join(out, 'index.html'),
  page({
    title: 'Lux Path Studios',
    description: 'A small, independent studio making thoughtful, family-friendly apps that help you learn, grow and enjoy your day.',
    body: `<figure class="hero">
<video id="hero-video" controls playsinline preload="auto" poster="logo-animation-poster.jpg" style="max-width:100%;height:auto" aria-label="The Lux Path Studios logo animation">
<source src="logo-animation.mp4" type="video/mp4">
</video>
<button class="hero-sound" id="hero-sound" type="button" hidden>▶ Play with sound</button>
<figcaption>Logo music piano samples: Headroom Piano by Bengt Nilsson (CC BY 4.0).</figcaption>
</figure>
<script src="hero.js?v=${HERO_V}" defer></script>
<h1>Lux Path Studios</h1>
<p class="lead">Light for the path, one day at a time. Lux Path Studios is a small, independent studio making thoughtful apps that help people learn, grow and enjoy their day, with something new on the way. Whatever we make, it should leave you better off than it found you.</p>
<h2 class="values-h">What we care about</h2>
<ul class="values">
<li><strong>Rooted in faith.</strong> Our faith shapes how we work: honesty, kindness and real care for the people who use what we make. Some of our apps are about faith; all of them are made in that spirit.</li>
<li><strong>Good for you.</strong> Every app should make your day a little better, whether it teaches, helps or is just fun.</li>
<li><strong>Safe for the whole family.</strong> Nothing you’d be uncomfortable letting your kids see.</li>
<li><strong>Honest and respectful.</strong> Clear words, no tricks to keep you hooked, and real care for your time and privacy.</li>
</ul>
<p class="motto">Our name comes from Psalm 119:105: “Your word is a lamp to my feet, and a light for my path.” <em>Lux</em> is Latin for light.</p>
${today}
<script src="today.js" defer></script>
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
  }).replaceAll('="./', '="/').replaceAll('srcset="./', 'srcset="/'),   // the 404 page can show at any depth: use root links
);

console.log('Built', path.relative(here, out), 'with', APPS.length * 2 + UNLISTED.length * 3 + 2, 'pages;', VERSES.length, 'verses and', QUESTIONS.length, 'questions in the daily cycle.');

// Builds luxpathstudios.com. Each app's privacy, support and terms pages are made from that app's own
// files, so the site always says exactly what the apps say. Run from this folder: node build.mjs
// Output goes to ./docs (GitHub Pages publishes main › /docs). Nothing here collects anything:
// no cookies, no analytics, no outside fonts or scripts. The home page has one small script, hero.js,
// which plays the logo animation once (silently) and adds the "Play with sound" button.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const here = import.meta.dirname;
const docs = path.join(here, '..');   // the other project folders sit next to this one in Documents
const out = path.join(here, 'docs');
// Version tags: change whenever the file changes, so browsers fetch the new copy right away
// instead of a saved one (GitHub Pages lets browsers keep files for 10 minutes).
const version = (file) => createHash('sha1').update(fs.readFileSync(path.join(here, file))).digest('hex').slice(0, 8);
const CSS_V = version('style.css'), HERO_V = version('hero.js');
const SUPPORT = 'support@luxpathstudios.com';
const PUBLISHED = process.env.PUBLISHED ?? 'November 2026';

// ─── The apps, by category ──────────────────────────────────────────────────────────────────────────
// An app with `draft` gets privacy and support pages from its "Privacy policy and support — draft.md".
// An app with `files` gets one page per file (Markdown, or an HTML page whose <main> is used).
// An app with neither shows "pages arrive with the launch". An entry with no `slug` is a placeholder card.
// When an app launches: change its `status`, rebuild, check, push.
const SOON = 'Coming soon to the App Store and Google Play.';
const CATEGORIES = [
  {
    id: 'faith',
    name: 'Faith',
    blurb: 'The Bible, prayer and the life of Jesus, made simple and welcoming for anyone who’s curious.',
    apps: [
      {
        slug: 'seasoned-faith', name: 'Seasoned Faith', status: SOON,
        line: 'Answers to big questions about God, Jesus and the Bible, with short daily lessons and a place to shape your own story.',
        draft: path.join(docs, 'Seasoned Faith', 'docs', 'Privacy policy and support — draft.md'),
        icon: path.join(docs, 'Seasoned Faith', 'assets', 'images', 'icon.png'),
        color: '#2F6F8F', dark: '#8DBFD6',
      },
      {
        slug: 'worship-path', name: 'Worship Path', status: SOON,
        line: 'Learn to pray out loud, in your own words, with four simple steps.',
        draft: path.join(docs, 'Worship Path', 'docs', 'Privacy policy and support — draft.md'),
        icon: path.join(docs, 'Worship Path', 'assets', 'images', 'icon.png'),
        color: '#3A6B57', dark: '#8FC2AA',
      },
      {
        slug: 'gospel-seed', name: 'Gospel Seed', status: SOON,
        line: 'Everything Jesus said and did, one short lesson at a time, through the four Gospels.',
        draft: path.join(docs, 'Gospel Seed', 'docs', 'Privacy policy and support — draft.md'),
        icon: path.join(docs, 'Gospel Seed', 'assets', 'images', 'icon.png'),
        color: '#5B4B8A', dark: '#B8A9E3',
        // Left off the live page on purpose (Patrick, December 2026).
        omit: [/^If you add the Gospel Seed widget.*$/m],
      },
      {
        slug: 'scripture-shelf', name: 'Scripture Shelf', status: SOON,
        line: 'A friendly, book-by-book guide to all 66 books of the Bible, with every verse a tap away.',
        icon: path.join(docs, 'Scripture Shelf', 'assets', 'images', 'icon.png'),
        color: '#8A5A1E', dark: '#E2B26F',
      },
    ],
  },
  {
    id: 'learn',
    name: 'Learning & Skills',
    blurb: 'Learn by doing: see it, try it, get it, at any age.',
    apps: [
      {
        slug: 'know-the-play', name: 'Know the Play', status: 'In development for iPad, iPhone and Android.',
        line: 'Baseball IQ for young players: see the situation, tap where the ball goes, and learn every position.',
        icon: path.join(docs, 'Know the Play', 'assets', 'images', 'icon.png'),
        color: '#1B3554', dark: '#FFC83D',
      },
      { name: 'A 3D anatomy trainer', line: 'Explore the body in 3D and practise real procedures, for medical learners.', status: 'In the workshop' },
    ],
  },
  {
    id: 'organize',
    name: 'Organize & Plan',
    blurb: 'Calendars and tools that keep busy lives and busy teams on track.',
    apps: [
      {
        slug: 'kinlane', name: 'Kinlane', status: 'In development for iPhone and iPad.',
        line: 'The family calendar that knows who’s where, and who’s got it.',
        letter: 'K', color: '#9A5A12', dark: '#E8912D',
      },
      {
        slug: 'rephuddle', name: 'RepHuddle', status: 'Coming soon.',
        line: 'A team calendar and account organizer for medical device sales reps: who’s covering what today, and what to know about every account.',
        icon: path.join(docs, 'Rep Calendar App', 'app', 'assets', 'images', 'icon.png'),
        color: '#2B45E0', dark: '#9DABFF',
        // The app links here (Rep Calendar App › app › src › data › contact.ts).
        files: { privacy: path.join(docs, 'Rep Calendar App', 'site', 'rephuddle', 'privacy', 'index.html') },
      },
    ],
  },
  {
    id: 'play',
    name: 'Games & Play',
    blurb: 'Beautiful games that are easy to start and hard to put down.',
    apps: [
      {
        slug: 'lumen', name: 'LUMEN Chess', status: 'Coming soon for iPhone, iPad and Mac.',
        line: 'A beautiful 3D chess game that teaches you, from your very first move to expert.',
        icon: path.join(docs, 'LUMEN', 'LumenChess', 'LumenChess', 'Assets.xcassets', 'AppIcon.appiconset', 'icon-1024.png'),
        color: '#7A5A12', dark: '#E5B95C',
        // The app shows this same privacy policy in Settings › Privacy.
        files: {
          privacy: path.join(docs, 'LUMEN', 'LumenChess', 'LumenChess', 'PrivacyPolicy.md'),
          support: path.join(docs, 'LUMEN', 'docs', 'legal', 'support.md'),
          terms: path.join(docs, 'LUMEN', 'docs', 'legal', 'terms-of-use.md'),
        },
      },
      { name: 'An open-world adventure', line: 'Walk, climb and swim through the hills and villages around the Sea of Galilee, 2,000 years ago.', status: 'In the workshop' },
      { name: 'A virtual reality game', line: 'Made for Meta Quest headsets.', status: 'In the workshop' },
    ],
  },
  {
    id: 'health',
    name: 'Health & Wellness',
    blurb: 'Simple help for moving more, resting well and feeling good.',
    apps: [{ name: 'Coming soon', line: 'The first app in this shelf is still an idea. Watch this space.' }],
  },
  {
    id: 'home',
    name: 'Family & Home',
    blurb: 'Help for the everyday business of running a home and looking after the people in it.',
    apps: [{ name: 'Coming soon', line: 'Like keeping a family’s important papers, accounts and plans together in one safe place.' }],
  },
  {
    id: 'custom',
    name: 'Made for You',
    blurb: 'Custom apps for churches, teams and small businesses.',
    apps: [{ name: 'Have an idea?', line: 'If an app would make your group’s life easier, we’d love to hear about it.', email: true }],
  },
];
const APPS = CATEGORIES.flatMap((c) => c.apps).filter((a) => a.slug);
const KINDS = { privacy: 'Privacy Policy', support: 'Support', terms: 'Terms of Use' };
const SHORT = { privacy: 'Privacy policy', support: 'Support', terms: 'Terms' };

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
function draftPages(app) {
  let md = fs.readFileSync(app.draft, 'utf8').replace(/\r\n/g, '\n');
  for (const re of app.omit ?? []) md = md.replace(re, '');
  const part = (n) => {
    const start = md.indexOf(`## Page ${n}:`);
    if (start < 0) throw new Error(`No "## Page ${n}:" in ${app.draft}`);
    const end = n === 1 ? md.indexOf('## Page 2:') : md.length;
    const body = md.slice(start, end).split('\n').slice(1).join('\n');
    return markdown(body.replace(/\n---\s*$/, ''));
  };
  return { privacy: part(1), support: part(2) };
}

/** An app's pages as { kind: html }. */
function appPages(app) {
  if (app.draft) return draftPages(app);
  return Object.fromEntries(Object.entries(app.files ?? {}).map(([kind, file]) => {
    const text = fs.readFileSync(file, 'utf8');
    if (!file.endsWith('.html')) return [kind, markdown(text)];
    const main = text.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    if (!main) throw new Error(`No <main> in ${file}`);
    return [kind, main[1].replace(/<p class="date">/g, '<p class="crumbs">').trim()];
  }));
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

/** The app's icon: its own picture, or a coloured letter tile until it has one. */
const iconHtml = (a, size, src) =>
  a.icon
    ? `<img class="icon" src="${src}" alt="" width="${size}" height="${size}">`
    : `<span class="icon letter" aria-hidden="true" style="width:${size}px;height:${size}px">${esc(a.letter)}</span>`;

let pageCount = 0;
for (const app of APPS) {
  if (app.icon) execResize(app.icon, path.join(out, 'images', `${app.slug}.png`));
  app.pages = appPages(app);
  const kinds = Object.keys(app.pages);
  if (!kinds.length) continue;
  const linkRow = (prefix) => kinds.map((k) => `<a href="${prefix}${k}/">${SHORT[k]}</a>`).join(' · ');
  // The app's own page (luxpathstudios.com/<app>/): for now its card and links; later, screens and videos.
  fs.mkdirSync(path.join(out, app.slug), { recursive: true });
  fs.writeFileSync(
    path.join(out, app.slug, 'index.html'),
    page({
      title: `${app.name} · Lux Path Studios`,
      description: app.line,
      body: `<p class="crumbs"><a href="../">Home</a> › ${esc(app.name)}</p>
<section class="app-hero">
${iconHtml(app, 120, `../images/${app.slug}.png`)}
<div>
<h1>${esc(app.name)}</h1>
<p class="lead">${esc(app.line)}</p>
<p class="status">${esc(app.status)}</p>
<p class="links">${linkRow('')}</p>
</div>
</section>`,
      color: app.color, dark: app.dark, depth: 1,
    }),
  );
  pageCount++;
  for (const [kind, html] of Object.entries(app.pages)) {
    const dir = path.join(out, app.slug, kind);
    fs.mkdirSync(dir, { recursive: true });
    const nav = `<p class="crumbs"><a href="../../">Home</a> › <a href="../">${esc(app.name)}</a> › ${linkRow('../')}</p>`;
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      page({
        title: `${app.name}: ${KINDS[kind]}`,
        description: kind === 'privacy' ? `How ${app.name} handles your information.` : kind === 'support' ? `Help with ${app.name}.` : `The terms of use for ${app.name}.`,
        body: nav + '\n' + html,
        color: app.color, dark: app.dark, depth: 2,
      }),
    );
    pageCount++;
  }
}

/** Copies an icon at 176 px (twice the 88 px it shows at), using macOS's built-in image tool. */
function execResize(from, to) {
  const r = spawnSync('sips', ['-Z', '176', from, '--out', to], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`Could not copy the icon ${from}: ${r.stderr}`);
}

const card = (a) => {
  if (!a.slug) {
    const more = a.email ? ` <a href="mailto:${SUPPORT}">${SUPPORT}</a>` : '';
    return `<article class="card idea">
<div>
<h3>${esc(a.name)}</h3>
<p>${esc(a.line)}${more}</p>
${a.status ? `<p class="status">${esc(a.status)}</p>` : ''}
</div>
</article>`;
  }
  const kinds = Object.keys(a.pages);
  const links = kinds.length
    ? `<p class="links"><a href="${a.slug}/">About</a> · ${kinds.map((k) => `<a href="${a.slug}/${k}/">${SHORT[k]}</a>`).join(' · ')}</p>`
    : `<p class="links-soon">Privacy and support pages arrive with the launch.</p>`;
  return `<article class="card" style="--light:${a.color};--dark:${a.dark}">
${iconHtml(a, 72, `images/${a.slug}.png`)}
<div>
<h3>${kinds.length ? `<a class="name" href="${a.slug}/">${esc(a.name)}</a>` : esc(a.name)}</h3>
<p>${esc(a.line)}</p>
<p class="status">${esc(a.status)}</p>
${links}
</div>
</article>`;
};

const shelves = CATEGORIES.map(
  (c) => `<section class="shelf" id="${c.id}" aria-labelledby="${c.id}-h">
<h2 id="${c.id}-h">${esc(c.name)}</h2>
<p class="shelf-blurb">${esc(c.blurb)}</p>
<div class="cards">
${c.apps.map(card).join('\n')}
</div>
</section>`,
).join('\n');

const DESCRIPTION = 'Lux Path Studios is a small, independent studio making apps that make life easier, better or more fun.';
fs.writeFileSync(
  path.join(out, 'index.html'),
  page({
    title: 'Lux Path Studios',
    description: DESCRIPTION,
    body: `<figure class="hero">
<video id="hero-video" controls playsinline preload="auto" poster="logo-animation-poster.jpg" style="max-width:100%;height:auto" aria-label="The Lux Path Studios logo animation">
<source src="logo-animation.mp4" type="video/mp4">
</video>
<button class="hero-sound" id="hero-sound" type="button" hidden>▶ Play with sound</button>
<figcaption>Logo music piano samples: Headroom Piano by Bengt Nilsson (CC BY 4.0).</figcaption>
</figure>
<script src="hero.js?v=${HERO_V}" defer></script>
<h1>Apps that make life easier, better or more fun.</h1>
<p class="lead">Lux Path Studios is a small, independent studio, and we don’t stick to one kind of app. A family calendar, a baseball coach for young players, a chess teacher, a game to unwind with: if it can make someone’s day a little brighter, we want to build it.</p>
<p class="name-note"><em>Lux</em> is Latin for light. That’s the idea behind everything we make: a little more light on your path.</p>
<h2 class="values-h">How we build</h2>
<ul class="values">
<li><strong>Made to help.</strong> Every app should make your day easier, better or more fun.</li>
<li><strong>Made with care.</strong> Clear words, thoughtful design and the small details that make an app a pleasure to use.</li>
<li><strong>Safe for the whole family.</strong> Nothing you’d be uncomfortable letting your kids see.</li>
<li><strong>Respectful of your time and privacy.</strong> No tricks to keep you hooked, and only the information an app truly needs.</li>
</ul>
<nav class="shelf-nav" aria-label="App categories">
${CATEGORIES.map((c) => `<a href="#${c.id}">${esc(c.name)}</a>`).join('\n')}
</nav>
${shelves}
<p class="contact">Questions, ideas or help with an app? Email <a href="mailto:${SUPPORT}">${SUPPORT}</a>.</p>`,
    color: '#2F6F8F',
    dark: '#8DBFD6',
    depth: 0,
  }),
);
pageCount++;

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
pageCount++;

console.log('Built', path.relative(here, out), 'with', pageCount, 'pages,', APPS.length, 'apps in', CATEGORIES.length, 'categories.');

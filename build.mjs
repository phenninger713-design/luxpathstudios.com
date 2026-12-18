// Builds luxpathstudios.com. Each app's privacy, support and terms pages are made from that app's own
// files, so the site always says exactly what the apps say. Run from this folder: node build.mjs
// Output goes to ./docs (GitHub Pages publishes main › /docs). Nothing here collects anything:
// no cookies, no analytics, no outside fonts or scripts. The home page uses its own design (home.css) and one
// small script (home.js) for its effects and the logo film; the other pages use style.css. Neither script stores
// or sends anything.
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
const CSS_V = version('style.css');
const SUPPORT = 'support@luxpathstudios.com';
const COMPANY = 'Lux Path Studios LLC';      // the legal name: used in the footer, the legal page and each privacy page
const SITE = 'https://luxpathstudios.com';
const YEAR = new Date().getFullYear();
const urls = [];                              // every page, for sitemap.xml
const PUBLISHED = process.env.PUBLISHED ?? 'November 2026';

// ─── The apps, by category ──────────────────────────────────────────────────────────────────────────
// An app with `draft` gets privacy and support pages from its "Privacy policy and support — draft.md".
// An app with `files` gets one page per file (Markdown, or an HTML page whose <main> is used).
// An app with neither shows "pages arrive with the launch". An entry with no `slug` is a placeholder card.
// When an app launches: change its `status`, add its `stores` links, rebuild, check, push.
// Optional, for richer app pages as things develop (each shows only when it's filled in):
//   stores:   { appStore, googlePlay, mac, testflight, web }: links; a button shows for each one.
//             Add a store link only once the app is live there (or the TestFlight link is public).
//   features: ['Short point', …]: a list on the app's page.
//   screens:  [{ file, alt }]: screenshots (absolute paths), copied to images/<slug>/ and shown in a row.
//             Use screens from release versions of iOS and Android, not from beta versions.
//   video:    { file, poster }: a short preview film (MP4) on the app's page.
const SOON = 'Coming soon to the App Store and Google Play.';
const CATEGORIES = [
  {
    id: 'faith',
    name: 'Faith',
    blurb: 'Short, friendly apps about the Bible, prayer and the life of Jesus, for anyone who’s curious.',
    apps: [
      {
        slug: 'seasoned-faith', name: 'Seasoned Faith', status: SOON,
        line: 'Clear answers to big questions about God, Jesus and the Bible, with short daily lessons and a place to tell your own story.',
        draft: path.join(docs, 'Seasoned Faith', 'docs', 'Privacy policy and support — draft.md'), published: 'December 2026',   // five points added 18 Dec (owner)
        icon: path.join(docs, 'Seasoned Faith', 'assets', 'images', 'icon.png'),
        color: '#2F6F8F', dark: '#8DBFD6',
      },
      {
        slug: 'worship-path', name: 'Worship Path', status: SOON,
        line: 'Learn to pray out loud, in your own words, with four simple steps. Pray for others and send them a prayer card.',
        draft: path.join(docs, 'Worship Path', 'docs', 'Privacy policy and support — draft.md'), published: 'December 2026',
        // The draft marks the 18 Dec additions "(new, Dec 18)" for review; the live page shows the words without the marks.
        omit: [/\*\(new, Dec 18\)\* ?/g],
        unwrap: [/\*\(new, Dec 18: (.*?)\)\*/g],
        icon: path.join(docs, 'Worship Path', 'assets', 'images', 'icon.png'),
        color: '#3A6B57', dark: '#8FC2AA',
      },
      {
        slug: 'gospel-seed', name: 'Gospel Seed', status: SOON,
        line: 'Everything Jesus said and did, in short lessons of about four minutes, through all four Gospels.',
        draft: path.join(docs, 'Gospel Seed', 'docs', 'Privacy policy and support — draft.md'),
        icon: path.join(docs, 'Gospel Seed', 'assets', 'images', 'icon.png'),
        color: '#5B4B8A', dark: '#B8A9E3',
        // Left off the live page on purpose (Patrick, December 2026).
        omit: [/^If you add the Gospel Seed widget.*$/m],
      },
      {
        slug: 'scripture-shelf', name: 'Scripture Shelf', status: SOON,
        draft: path.join(docs, 'Scripture Shelf', 'docs', 'Privacy policy and support — draft.md'), published: 'December 2026',
        line: 'A friendly, book-by-book guide to all 66 books of the Bible, with every verse a tap away.',
        icon: path.join(docs, 'Scripture Shelf', 'assets', 'images', 'icon.png'),
        color: '#8A5A1E', dark: '#E2B26F',
      },
    ],
  },
  {
    id: 'learn',
    name: 'Learning & Skills',
    blurb: 'Learn by doing: see it, try it, get it.',
    apps: [
      {
        slug: 'know-the-play', name: 'Know the Play', status: 'In development for iPad, iPhone and Android.',
        draft: path.join(docs, 'Know the Play', 'docs', 'Privacy policy and support — draft.md'), published: 'December 2026',
        line: 'Baseball smarts for young players. See the game situation, tap where the ball goes, and learn every position on the field.',
        icon: path.join(docs, 'Know the Play', 'assets', 'images', 'icon.png'),
        color: '#1B3554', dark: '#FFC83D',
      },
      { name: 'A 3D anatomy trainer', line: 'Explore the body in 3D, then practice real procedures in a virtual X-ray room. Made for medical learners.', status: 'In the workshop' },
    ],
  },
  {
    id: 'organize',
    name: 'Organize & Plan',
    blurb: 'Tools that keep busy teams on the same page.',
    apps: [
      {
        slug: 'rephuddle', name: 'RepHuddle', status: 'Coming soon for iPhone, iPad and Android.',
        line: 'A team calendar for medical device sales reps. See who’s covering what today, and everything the team knows about each account.',
        icon: path.join(docs, 'Rep Calendar App', 'app', 'assets', 'images', 'icon.png'),
        color: '#2B45E0', dark: '#9DABFF',
        // The app links here (Rep Calendar App › app › src › data › contact.ts).
        files: {
          privacy: path.join(docs, 'Rep Calendar App', 'site', 'rephuddle', 'privacy', 'index.html'),
          support: path.join(docs, 'Rep Calendar App', 'site', 'rephuddle', 'support', 'index.html'),
        },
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
        line: 'A beautiful 3D chess game that teaches you, from your very first move to expert. Free to start.',
        spotlight: 'A beautiful 3D chess game that teaches you, from your very first move to expert. Free to start, with one purchase for the full game.',
        icon: path.join(docs, 'LUMEN', 'LumenChess', 'LumenChess', 'Assets.xcassets', 'AppIcon.appiconset', 'icon-1024.png'),
        color: '#7A5A12', dark: '#E5B95C',
        // The app shows this same privacy policy in Settings › Privacy.
        files: {
          privacy: path.join(docs, 'LUMEN', 'LumenChess', 'LumenChess', 'PrivacyPolicy.md'),
          support: path.join(docs, 'LUMEN', 'docs', 'legal', 'support.md'),
          terms: path.join(docs, 'LUMEN', 'docs', 'legal', 'terms-of-use.md'),
        },
      },
      { name: 'An open-world adventure', line: 'Walk, climb and swim through the hills and lakeside villages around the Sea of Galilee, 2,000 years ago.', status: 'In the workshop' },
      { name: 'A virtual reality game', line: 'A new world to step into, made for Meta Quest headsets.', status: 'In the workshop' },
    ],
  },
];
// "On the drawing board": ideas, shown smaller and dimmer than real apps.
const IDEAS = [
  { name: 'Health & Wellness', line: 'Simple help for moving more, resting well and feeling good.' },
  { name: 'Family & Home', line: 'One safe place for a family’s important papers, accounts and plans.' },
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
  for (const re of app.unwrap ?? []) md = md.replace(re, '$1');
  if (app.published) md = md.replace(/\[date published\]/g, app.published);   // its own date, when newer than the others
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

/** The footer on every page. */
const footer = (up) => `<p>© ${YEAR} ${COMPANY} · An independent app studio · <a href="mailto:${SUPPORT}">${SUPPORT}</a></p>
<p>This site sets no cookies and has no ads or trackers. <a href="${up}legal/">Privacy, legal and credits</a></p>`;

/** Canonical address and link-preview tags shared by every page. `at` is the page's path, such as "lumen/". */
const shareTags = (title, description, at) => `<link rel="canonical" href="${SITE}/${at}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lux Path Studios">
<meta property="og:url" content="${SITE}/${at}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`;

function page({ title, description, body, color, dark, depth, bodyClass, at }) {
  const up = depth ? '../'.repeat(depth) : './';
  if (at !== undefined) urls.push(at);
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
<meta name="theme-color" content="#0E1426">
${at !== undefined ? shareTags(title, description, at) : '<meta name="robots" content="noindex">'}
<link rel="stylesheet" href="${up}style.css?v=${CSS_V}">
<style>:root{--brand:${dark}}</style>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
<header class="top"><div class="bar"><a class="home" href="${up}"><img class="logo" src="${up}logo-dark.png" alt="Lux Path Studios" width="131" height="42"></a><a class="hello" href="mailto:${SUPPORT}">Say hello</a></div></header>
<main>
${body}
</main>
<footer><div class="bar">
${footer(up)}
</div></footer>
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
fs.writeFileSync(path.join(out, 'site.webmanifest'), JSON.stringify({
  name: 'Lux Path Studios', short_name: 'Lux Path', theme_color: '#0E1426', background_color: '#0E1426', display: 'browser',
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
  if (app.icon) app.v = createHash('sha1').update(fs.readFileSync(path.join(out, 'images', `${app.slug}.png`))).digest('hex').slice(0, 8);
  app.pages = appPages(app);
  const kinds = Object.keys(app.pages);
  app.hasPage = Boolean(kinds.length || app.stores || app.features || app.screens || app.video);
  if (!app.hasPage) continue;
  const extras = appExtras(app);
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
${iconHtml(app, 120, `../images/${app.slug}.png?v=${app.v}`)}
<div>
<h1>${esc(app.name)}</h1>
<p class="lead">${esc(app.line)}</p>
<p class="status">${esc(app.status)}</p>
<p class="links">${extras.buttons}${kinds.map((k) => `<a href="${k}/">${SHORT[k]}</a>`).join('')}</p>
</div>
</section>
${extras.body}${app.stores ? '' : `\n<p class="note">${esc(app.name)} is still in development, so its features, look, price and platforms may change before release.</p>`}`,
      color: app.color, dark: app.dark, depth: 1, at: `${app.slug}/`,
    }),
  );
  pageCount++;
  for (const [kind, html] of Object.entries(app.pages)) {
    const dir = path.join(out, app.slug, kind);
    fs.mkdirSync(dir, { recursive: true });
    const nav = `<p class="crumbs"><a href="../../">Home</a> › <a href="../">${esc(app.name)}</a> › ${linkRow('../')}</p>`;
    // Google Play asks that a privacy policy name the developer shown in the store listing.
    const maker = kind === 'privacy' && !html.includes(COMPANY)
      ? `\n<h2>Who makes ${esc(app.name)}</h2>\n<p>${esc(app.name)} is made by ${COMPANY}, an independent app studio in the United States. Questions or requests about your privacy: <a href="mailto:${SUPPORT}">${SUPPORT}</a>.</p>`
      : '';
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      page({
        title: `${app.name}: ${KINDS[kind]}`,
        description: kind === 'privacy' ? `How ${app.name} handles your information.` : kind === 'support' ? `Help with ${app.name}.` : `The terms of use for ${app.name}.`,
        body: nav + '\n' + html + maker,
        color: app.color, dark: app.dark, depth: 2, at: `${app.slug}/${kind}/`,
      }),
    );
    pageCount++;
  }
}

/** Store buttons, features, screenshots and the preview film for an app's page: each only when filled in. */
function appExtras(app) {
  const STORE = { appStore: 'App Store', googlePlay: 'Google Play', mac: 'Mac App Store', testflight: 'Try the beta (TestFlight)', web: 'Open on the web' };
  const buttons = Object.entries(app.stores ?? {}).filter(([, url]) => url)
    .map(([k, url]) => `<a class="store" href="${esc(url)}" rel="noopener">${STORE[k] ?? esc(k)}</a>`).join('');
  const parts = [];
  if (app.features?.length) parts.push(`<h2>What’s inside</h2>\n<ul class="features">${app.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`);
  if (app.screens?.length) {
    const dir = path.join(out, 'images', app.slug);
    fs.mkdirSync(dir, { recursive: true });
    const shots = app.screens.map((sc, i) => {
      const name = `screen-${i + 1}.png`;
      const r = spawnSync('sips', ['-Z', '1400', '-s', 'format', 'png', sc.file, '--out', path.join(dir, name)], { encoding: 'utf8' });
      if (r.status !== 0) throw new Error(`Could not copy the screenshot ${sc.file}: ${r.stderr}`);
      return `<li><img src="../images/${app.slug}/${name}?v=${version(path.relative(here, sc.file))}" alt="${esc(sc.alt ?? '')}" loading="lazy"></li>`;
    });
    parts.push(`<h2>Screens</h2>\n<ul class="screens" tabindex="0" aria-label="${esc(app.name)} screens">${shots.join('')}</ul>`);
  }
  if (app.video) {
    const dir = path.join(out, 'images', app.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(app.video.file, path.join(dir, 'preview.mp4'));
    if (app.video.poster) fs.copyFileSync(app.video.poster, path.join(dir, 'preview.jpg'));
    parts.push(`<h2>See it in action</h2>\n<video class="preview" controls playsinline preload="none"${app.video.poster ? ` poster="../images/${app.slug}/preview.jpg"` : ''}><source src="../images/${app.slug}/preview.mp4" type="video/mp4"></video>`);
  }
  return { buttons, body: parts.join('\n') };
}

/** Copies an icon at 176 px (twice the 88 px it shows at), using macOS's built-in image tool. */
function execResize(from, to) {
  const r = spawnSync('sips', ['-Z', '176', from, '--out', to], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`Could not copy the icon ${from}: ${r.stderr}`);
}

// ─── Home page: the "Lantern Showcase" design (home.css, home.js) ───────────────────────────────────
const HOME_CSS_V = version('home.css'), HOME_JS_V = version('home.js');
fs.copyFileSync(path.join(here, 'home.css'), path.join(out, 'home.css'));
fs.copyFileSync(path.join(here, 'home.js'), path.join(out, 'home.js'));

const img = (a) => `images/${a.slug}.png?v=${a.v}`;
const linksOf = (a) => {
  if (!a.hasPage) return '';
  const kinds = Object.keys(a.pages ?? {});
  return [`<a href="${a.slug}/">About</a>`, ...kinds.map((k) => `<a href="${a.slug}/${k}/">${SHORT[k]}</a>`)].join(' · ');
};
const nameOf = (a) => (a.hasPage ? `<a class="name" href="${a.slug}/">${esc(a.name)}</a>` : esc(a.name));
const BLUEPRINT = `<svg viewBox="0 0 110 110" aria-hidden="true" focusable="false" fill="none" stroke="#8DBFD6" stroke-width="1.2" stroke-opacity=".7"><rect x="15" y="15" width="80" height="80" rx="8" stroke-dasharray="4 4"/><path d="M15 15l80 80M95 15l-80 80"/><circle cx="55" cy="55" r="22"/><path d="M55 5v14M55 91v14M5 55h14M91 55h14"/><path d="M55 41l3.5 10.5L69 55l-10.5 3.5L55 69l-3.5-10.5L41 55l10.5-3.5z" fill="#FFD467" stroke="none"/></svg>`;
const ideaCard = (i) => `<li><article class="card idea"><div class="art">${BLUEPRINT}</div><div class="body">
<h3>${esc(i.name)}</h3>
<p>${esc(i.line)}</p>
<p class="status">${esc(i.status ?? 'Still an idea.')}</p></div></article></li>`;
const appCard = (a) => {
  if (!a.slug) return ideaCard(a);
  const art = a.icon ? `<img src="${img(a)}" alt="" width="96" height="96">` : `<span class="icon letter" aria-hidden="true">${esc(a.letter)}</span>`;
  const links = linksOf(a);
  return `<li><article class="card" style="--accent:${a.dark}"><div class="art">${art}</div><div class="body">
<h3>${nameOf(a)}</h3>
<p>${esc(a.line)}</p>
<p class="status">${esc(a.status)}</p>${links ? `\n<p class="links">${links}</p>` : ''}</div></article></li>`;
};
const shelf = (id, name, blurb, items) => `<section class="shelf" id="${id}" aria-labelledby="${id}-h">
<div class="shelf-head"><div><h2 id="${id}-h">${esc(name)}</h2><p class="blurb">${esc(blurb)}</p></div>
<div class="arrows"><button type="button" data-dir="-1" aria-label="Scroll ${esc(name)} back">←</button><button type="button" data-dir="1" aria-label="Scroll ${esc(name)} forward">→</button></div></div>
<ul class="rail" tabindex="0" aria-label="${esc(name)}">
${items.join('\n')}
</ul>
</section>`;

const SPOT = APPS.find((a) => a.slug === 'lumen');   // "Next up": swap this when another app nears launch
// The device in the hero shows only apps outside the Faith shelf, plus mosaic tiles for apps still to come.
const faithSlugs = new Set(CATEGORIES.find((c) => c.id === 'faith').apps.map((a) => a.slug));
const shown = APPS.filter((a) => a.icon && a !== SPOT && !faithSlugs.has(a.slug));
const screenApps = [...shown.map((a) => `<div class="app"><img src="${img(a)}" alt=""><span>${esc(a.name)}</span></div>`)];
for (let t = 1; screenApps.length < 6; t++) screenApps.push(`<div class="app"><i class="tile t${t}"></i><span>&nbsp;</span></div>`);
const orbs = [shown[0], SPOT, shown[1] ?? SPOT];

const words = ['Apps', 'that', 'make', 'life', ['easier,', '2s'], ['better', '4s'], 'and', ['more', '6s'], ['fun.', '6s']];
const h1 = words.map((w, i) => Array.isArray(w)
  ? `<span class="w lit" style="--i:${i};--b:${w[1]}">${w[0]}</span>`
  : `<span class="w" style="--i:${i}">${w}</span>`).join(' ');

const DESCRIPTION = 'An independent app studio making games, learning tools, planners and faith apps for iPhone, iPad and Android. Made with care.';
const TITLE = 'Lux Path Studios: Apps that make life easier, better and more fun';
fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(TITLE)}</title>
<meta name="description" content="${esc(DESCRIPTION)}">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<meta name="theme-color" content="#0E1426">
${shareTags(TITLE, DESCRIPTION, '')}
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'Lux Path Studios', legalName: COMPANY, url: `${SITE}/`, logo: `${SITE}/icon-512.png`, email: SUPPORT })}</script>
<link rel="stylesheet" href="home.css?v=${HOME_CSS_V}">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
<div class="wrap">
<a class="logo-link" href="./"><img class="logo" src="logo-dark.png" alt="Lux Path Studios" width="131" height="42"></a>
<a class="hello" href="mailto:${SUPPORT}">Say hello</a>
</div>
</header>

<main id="main">
<div class="hero" id="hero">
<div class="wrap">
<div>
<h1><span class="sr">Apps that make life easier, better and more fun.</span><span aria-hidden="true">${h1}</span></h1>
<p class="lead">We’re a small, independent studio, and we don’t stick to one kind of app. Games, learning tools, planners and more: if it can brighten someone’s day, we want to build it.</p>
<p class="ctas"><a class="btn primary" href="#apps">See what we’re making</a> <a class="btn" href="mailto:${SUPPORT}">Say hello</a></p>
<button class="film-btn" id="film-open" type="button" hidden><span class="play" aria-hidden="true">▶</span> Watch our logo film (with sound)</button>
<p class="name-note"><em>Lux</em> is Latin for light. Everything we make is meant to bring a little more of it to your day.</p>
</div>
<div class="stage" aria-hidden="true">
<div class="lamp"></div>
<div class="floaty">
<div class="device" id="device">
<div class="back"></div><div class="edge"></div>
<div class="front">
<div class="screen">
<div class="widget"><img src="${img(SPOT)}" alt=""><div><small>Next up</small><b>${esc(SPOT.name)}</b></div></div>
${screenApps.join('\n')}
<div class="dock"></div>
<div class="glare"></div>
</div>
</div>
${orbs.map((a, i) => `<img class="orb o${i + 1}" src="${img(a)}" alt="">`).join('\n')}
</div>
</div>
</div>
</div>
</div>

<nav class="catbar" id="apps" aria-labelledby="nav-h">
<div class="wrap">
<p class="nav-label" id="nav-h">Browse by category</p>
<ul class="seg" id="seg">
<li><a href="#next">Next up</a></li>
${CATEGORIES.map((c) => `<li><a href="#${c.id}">${esc(c.name)}</a></li>`).join('\n')}
<li><a href="#ideas">On the drawing board</a></li>
<li class="pill" aria-hidden="true"></li>
</ul>
</div>
</nav>

<div class="wrap">
<section class="feature rv" id="next" aria-labelledby="spot-h">
<div class="copy">
<p class="eyebrow">Next up</p>
<h2 id="spot-h"><a class="name" href="${SPOT.slug}/">${esc(SPOT.name)}</a></h2>
<p class="desc">${esc(SPOT.spotlight ?? SPOT.line)}</p>
<p class="name-note">${esc(SPOT.status)}</p>
<p class="links" style="margin-top:14px;font-weight:600">${linksOf(SPOT)}</p>
</div>
<div class="board3d" aria-hidden="true"><div class="plane"></div><div class="beam"></div><img src="${img(SPOT)}" alt=""></div>
</section>

${CATEGORIES.map((c) => shelf(c.id, c.name, c.blurb, c.apps.map(appCard))).join('\n\n')}

${shelf('ideas', 'On the drawing board', 'Ideas we’d love to build next.', IDEAS.map(ideaCard))}
</div>

<section class="paper" aria-labelledby="how-h">
<div class="wrap">
<h2 id="how-h">How we build</h2>
<ul class="statements" id="statements">
<li><strong>Made to help.</strong> Every app should make your day easier, better or more fun.</li>
<li><strong>Made with care.</strong> Clear words, thoughtful design and the small details that make an app a joy to use.</li>
<li><strong>Made for the whole family.</strong> Content you’d happily hand to your kids.</li>
<li><strong>Fair with your time and data.</strong> No tricks to keep you hooked. Each app asks only for what it truly needs, and its privacy page says exactly what that is.</li>
</ul>
</div>
</section>

<section class="custom" id="custom" aria-labelledby="custom-h">
<div class="wrap">
<div class="rv">
<h2 id="custom-h">Made for You</h2>
<p>Need an app or a website for your team, club or small business? We design and build both, made just for you. Tell us your idea and we’ll help bring it to life.</p>
<p><a class="btn primary" href="mailto:${SUPPORT}">Email us</a></p>
<p class="small">Questions or help with one of our apps? Same address: <a href="mailto:${SUPPORT}">${SUPPORT}</a></p>
</div>
<div class="mock rv" aria-hidden="true">
<div class="browser"><div class="chrome"><i></i><i></i><i></i></div><div class="page"><b></b><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>
<div class="phone"><div class="scr"><i></i><i></i><i></i><i></i><b></b><b></b></div></div>
</div>
</div>
</section>
</main>

<div class="wrap">
<footer>
${footer('./')}
</footer>
</div>

<dialog class="film" id="film" aria-label="The Lux Path Studios logo film">
<video controls playsinline preload="none" poster="logo-animation-poster.jpg"><source src="logo-animation.mp4" type="video/mp4"></video>
<div class="bar"><span>Logo music: piano samples from <a href="https://sfzinstruments.github.io/pianos/headroom_piano">Headroom Piano</a> by Bengt Nilsson, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, arranged by Lux Path Studios.</span><button class="close" type="button">Close</button></div>
</dialog>
<script src="home.js?v=${HOME_JS_V}" defer></script>
</body>
</html>
`);
pageCount++;
urls.unshift('');

// ─── Privacy, legal and credits: the site's own small print ─────────────────────────────────────────
const policyList = APPS.filter((a) => a.pages?.privacy)
  .map((a) => `<li><a href="../${a.slug}/privacy/">${esc(a.name)}</a></li>`).join('');
fs.mkdirSync(path.join(out, 'legal'), { recursive: true });
fs.writeFileSync(path.join(out, 'legal', 'index.html'), page({
  title: 'Privacy, legal and credits · Lux Path Studios',
  description: 'How this website handles your information, plus trademarks and credits.',
  at: 'legal/', depth: 1, color: '#2F6F8F', dark: '#FFD467',
  body: `<p class="crumbs"><a href="../">Home</a> › Privacy, legal and credits</p>
<h1>Privacy, legal and credits</h1>
<p class="lead">The small print for luxpathstudios.com, kept short and plain.</p>
<h2>This website and your privacy</h2>
<p>This site sets no cookies and has no ads, analytics or tracking scripts. It loads no outside fonts or scripts.</p>
<p>The site is hosted by GitHub Pages. Like most web hosts, GitHub may record technical details of each visit, such as your IP address, to keep the service running and secure. See <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub’s privacy statement</a>.</p>
<p>If you email us, we use your message and address only to reply to you, and we never sell or share them.</p>
<h2>Our apps</h2>
<p>Each app has its own privacy policy that says exactly what that app keeps and why:</p>
<ul>${policyList}</ul>
<h2>Apps in development</h2>
<p>Apps marked “Coming soon”, “In development” or “In the workshop” aren’t released yet. Their names, features, look, prices and platforms may change before release, and some ideas may never ship.</p>
<h2>Trademarks</h2>
<p>Lux Path Studios, the Lux Path logo and our app names and icons belong to ${COMPANY}.</p>
<p>Apple, iPhone, iPad, Mac and TestFlight are trademarks of Apple Inc., registered in the U.S. and other countries and regions. App Store is a service mark of Apple Inc. Google Play and Android are trademarks of Google LLC. Meta Quest is a trademark of Meta Platforms, Inc. Mentioning them doesn’t mean these companies endorse us.</p>
<h2>Credits</h2>
<p>The music in our logo film uses piano samples from <a href="https://sfzinstruments.github.io/pianos/headroom_piano">Headroom Piano</a> by Bengt Nilsson, licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, arranged by Lux Path Studios.</p>
<h2>Contact</h2>
<p>${COMPANY} · <a href="mailto:${SUPPORT}">${SUPPORT}</a></p>`,
}));
pageCount++;

// For search engines: what to read, and the list of pages.
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${SITE}/${u}</loc></url>`).join('\n')}
</urlset>
`);

fs.writeFileSync(
  path.join(out, '404.html'),
  page({
    title: 'Page not found · Lux Path Studios',
    description: 'Page not found.',
    body: '<h1>Page not found</h1><p class="lead">That page has wandered off the path.</p><p class="links"><a href="/">Go to the home page</a></p>',
    color: '#2F6F8F',
    dark: '#FFD467',
    depth: 0,
  }).replaceAll('="./', '="/').replaceAll('srcset="./', 'srcset="/'),   // the 404 page can show at any depth: use root links
);
pageCount++;

console.log('Built', path.relative(here, out), 'with', pageCount, 'pages,', APPS.length, 'apps in', CATEGORIES.length, 'categories.');

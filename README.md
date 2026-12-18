# luxpathstudios.com

The website for Lux Path Studios: a home page with the apps sorted into categories, a short page for each app, and each app's privacy policy, support and terms pages.

- Everything is built by `node build.mjs` from each app's own files (its `docs/Privacy policy and support — draft.md`, or the files listed under `files` in `build.mjs`), so the site always says what the apps say. Edit those, then rebuild.
- `docs/` is what GitHub Pages publishes (Settings › Pages › Deploy from a branch › main › /docs) (with `CNAME` for luxpathstudios.com).
- **Apps and categories** are the `CATEGORIES` list at the top of `build.mjs`. Each app gets a card on the home page and its own page at luxpathstudios.com/<app>/ (later: screens and videos). Placeholder cards (no `slug`) hold a spot in a category until an app is ready. When an app launches, change its `status`, rebuild, check, push.
- **Logo and icons:** `favicon.svg` and the files in `brand/` come from the Lux Path brand kit (`Downloads/Lux-Path-Studios-Brand-Kit-2026`, folders `01-logos` and `03-web`). The header shows the Radiant logo in light mode and the Night logo in dark mode; the favicon, home-screen icons and link-preview image (`og-image.png`) use Night, the main theme. `build.mjs` copies them into `docs/`.
- **Home page design** ("Lantern Showcase", December 2026): `home.css` and `home.js`, written by `build.mjs` from the `CATEGORIES` list. A 3D iPad in the hero shows the non-Faith apps, a Next up spotlight (LUMEN Chess; change `SPOT` in `build.mjs`), swipeable category shelves, and the logo film (`brand/logo-animation.mp4`) in a pop-up with its piano credit (Headroom Piano by Bengt Nilsson, CC BY 4.0, which the licence requires). The app and policy pages use `style.css`. The other design ideas are saved in `design-concepts/` (not published).
- Nothing on the site collects anything: no cookies, no analytics, no outside fonts or scripts. `home.js` (the home page effects and logo film) stores and sends nothing.
- Saved for later on the `plans/advent-and-daily-site` branch (not live): the Advent Path and the bigger Lux Path Daily concept. See `plans/README.md` there.

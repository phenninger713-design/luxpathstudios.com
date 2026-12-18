# luxpathstudios.com

The website for Lux Path Studios: a home page with the apps sorted into categories, a short page for each app, and each app's privacy policy, support and terms pages.

- Everything is built by `node build.mjs` from each app's own files (its `docs/Privacy policy and support — draft.md`, or the files listed under `files` in `build.mjs`), so the site always says what the apps say. Edit those, then rebuild.
- `docs/` is what GitHub Pages publishes (Settings › Pages › Deploy from a branch › main › /docs) (with `CNAME` for luxpathstudios.com).
- **Apps and categories** are the `CATEGORIES` list at the top of `build.mjs`. Each app gets a card on the home page and its own page at luxpathstudios.com/<app>/ (later: screens and videos). Placeholder cards (no `slug`) hold a spot in a category until an app is ready. When an app launches, change its `status`, rebuild, check, push.
- **Logo and icons:** `favicon.svg` and the files in `brand/` come from the Lux Path brand kit (`Downloads/Lux-Path-Studios-Brand-Kit-2026`, folders `01-logos` and `03-web`). The header shows the Radiant logo in light mode and the Night logo in dark mode; the favicon, home-screen icons and link-preview image (`og-image.png`) use Night, the main theme. `build.mjs` copies them into `docs/`.
- **Logo animation** at the top of the home page: `brand/logo-animation.mp4` (a 720p copy of the kit's Night video, with the piano) and its poster frame. `hero.js` plays it once silently and adds a "Play with sound" button; visitors who ask their device for less motion see the still logo until they tap. The piano credit (Headroom Piano by Bengt Nilsson, CC BY 4.0) is shown under it, as the licence requires.
- Nothing on the site collects anything: no cookies, no analytics, no outside fonts or scripts. The one small script on the home page, `hero.js` (the logo animation), stores and sends nothing.
- Saved for later on the `plans/advent-and-daily-site` branch (not live): the Advent Path and the bigger Lux Path Daily concept. See `plans/README.md` there.

# luxpathstudios.com

The website for Lux Path Studios: a home page and each app's privacy policy and support page.

- The pages are built from each app's `docs/Privacy policy and support — draft.md` by `node build.mjs`, so the site always says what the drafts say. Edit the drafts, then rebuild.
- `docs/` is what GitHub Pages publishes (Settings › Pages › Deploy from a branch › main › /docs) (with `CNAME` for luxpathstudios.com).
- **Today's light** on the home page shows a verse (World English Bible, public domain) and a question for the family table. They change every day by themselves and cycle through the lists in `today.mjs`, so the site needs no upkeep. Add entries there and rebuild if you ever want more.
- **When a new app comes out:** add it to `APPS` in `build.mjs` (with its privacy-and-support draft and icon), rebuild, check, push. That's the only regular job.
- **Logo and icons:** `favicon.svg` and the files in `brand/` come from the Lux Path brand kit (`Downloads/Lux-Path-Studios-Brand-Kit-2026`, folders `01-logos` and `03-web`). The header shows the Radiant logo in light mode and the Night logo in dark mode; the favicon, home-screen icons and link-preview image (`og-image.png`) use Night, the main theme. `build.mjs` copies them into `docs/`.
- **Logo animation** at the top of the home page: `brand/logo-animation.mp4` (a 720p copy of the kit's Night video, with the piano) and its poster frame. `hero.js` plays it once silently and adds a "Play with sound" button; visitors who ask their device for less motion see the still logo until they tap. The piano credit (Headroom Piano by Bengt Nilsson, CC BY 4.0) is shown under it, as the licence requires.
- Nothing on the site collects anything: no cookies, no analytics, no outside fonts or scripts. The two small scripts on the home page, `today.js` (the day's verse and question) and `hero.js` (the logo animation), store and send nothing.
- Saved for later on the `plans/advent-and-daily-site` branch (not live): the Advent Path and the bigger Lux Path Daily concept. See `plans/README.md` there.

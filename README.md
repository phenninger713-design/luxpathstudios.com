# luxpathstudios.com

The website for Lux Path Studios: a home page and each app's privacy policy and support page.

- The pages are built from each app's `docs/Privacy policy and support — draft.md` by `node build.mjs`, so the site always says what the drafts say. Edit the drafts, then rebuild.
- `docs/` is what GitHub Pages publishes (Settings › Pages › Deploy from a branch › main › /docs) (with `CNAME` for luxpathstudios.com).
- **The Advent Path** (`docs/advent/`) is built from `advent.mjs`: one entry per day with the verse (World English Bible, public domain), a thought, something to do together and a carol. Edit it, then rebuild. The home page shows an Advent banner from 15 November to 6 January; rebuild after Epiphany and it goes away.
- Nothing on the site collects anything: no cookies, no analytics, no outside fonts or scripts. The one script, `advent.js` on the Advent page, only remembers lit lanterns in the visitor's own browser and sends nothing.

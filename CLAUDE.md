# Kasumu Taiwo & Co. Ltd website

Single-page marketing site with in-browser survey tools for Surv. Kasumu Taiwo, MNIS
(SURCON Reg. No. 4895), a registered surveyor in Abeokuta, Ogun State, Nigeria.
React 18 + Vite 5 + Tailwind 3, GSAP ScrollTrigger and Lenis for motion. No server: everything runs in the browser.

Live at https://kasumutaiwo.com.ng (Firebase Hosting, project `kasumutaiwo`; `kasumutaiwo.web.app` serves the same site).
Source: https://github.com/Benjamin4u10/Surveyor-Kasumu-Website (private, branch `main`).

## Commands

```
npm run dev      # Vite dev server (slow to start on this machine, ~30 s)
npm test         # node test_converter.mjs: 59 checks on the converter and survey maths
npm run build    # production build into dist/
npm run deploy   # test + build + firebase deploy --only hosting
```

The owner wants every approved change published and pushed: `npm run deploy`, then commit and `git push`.

## Layout of the code

```
src/App.jsx                 Lenis + GSAP setup, phone "screens", in-page link handling
src/components/             one file per section, plus Navbar, MobileNav, SurveyModal, PostNominal
src/utils/surveyMath.js     what the UI calls: convertCoordinates, traverse, polygon area
src/utils/geo/              dependency-free coordinate engine (see README.md)
src/utils/whatsapp.js       WhatsApp number, service list, consultation link, office map link
test_converter.mjs          tests for geo/ and surveyMath.js
firebase.json               hosting headers (index.html is no-cache, /assets is immutable)
```

Section order on the page: Hero (`#top`), Services (`#services`), Sub-Consultancy (`#b2b`),
Tools (`#tools`), Why Us (`#why-us`), The Surveyor (`#about`), Contact (`#contact`), Footer.
Nav links must stay in this same order.

## Phone vs desktop

- **Desktop (lg, 1024px and up):** one scrolling page with the top nav.
- **Below lg:** five separate screens chosen by the bottom bar (`MobileNav`): Home (hero + why-us),
  Services (services + b2b), Tools, Surveyor, Contact. `SECTION_SCREEN` in `App.jsx` maps each
  section id to a screen; the URL hash decides the screen. Sections on other screens are hidden with `max-lg:hidden`.
- All `a[href="#id"]` clicks are handled by one listener in `App.jsx` (Lenis's own `anchors` option is off on purpose).
  A new section needs an entry in `SECTION_SCREEN`.
- The header is transparent with light text only over the Home hero; every other phone screen forces it solid.
- `.swipe-row` / `.swipe-item` (index.css) make a sideways-swiping row on phones that becomes a grid at `sm:` or `md:`.

## Design rules

- Tokens are in `tailwind.config.js` (`nis-*` colours, Syne display, Inter body, JetBrains Mono for figures).
- Backgrounds alternate light and dark down the page. Dark sections alternate deep (`#031209`) and
  brand green (`.bg-brand-green`, used by Sub-Consultancy and Contact); the footer is near-black.
  A colour should not appear in only one section, and two neighbours should not share a background.
- `.fade-up` and `.clip-text` start invisible and are revealed by GSAP in `App.jsx`. New content using them
  must sit inside the root element so the reveal picks it up.
- Changing the height of a section changes ScrollTrigger positions; a ResizeObserver in `App.jsx` refreshes them.

## Wording rules (the owner is strict about these)

- "Record Copy" / "Record-Copy Lodgement", never "Red-Copy".
- Surveyors are "registered" by SURCON, never "licensed" or "accredited".
- Lodgement is with the "Office of the Surveyor-General"; in Ogun the lands office is the "Bureau of Lands and Survey".
- Names always carry the "Surv." prefix and the designation as a small tag: `Surv. Kasumu Taiwo<PostNominal>MNIS</PostNominal>`.
  He is MNIS, not FNIS. His mentor is "Surv. (Hon.) Bode Adeaga FNIS, PPNIS".
- No absolute guarantees ("100% accepted", "guarantee") and no invented credentials, numbers or biography.
  Known facts: SURCON 4895, MNIS, Federal School of Surveying Oyo, over 40 years in the profession,
  office at 4 Balogun Parapo Street, Oke-iro Adatan Junction, Abeokuta, phone +234 803 845 3471, email kasumutaiwo.co@gmail.com.

## Coordinate converter

- NNO is Minna / Nigeria West Belt (EPSG:26391). NNO <-> UTM Minna 31N is an exact reprojection and reproduces the
  published Ogun control table to about 3 mm. Do not go back to the fitted Helmert / local-fit transform (`localFit.js` is kept only for comparison).
- AT6 local coordinates are treated as offsets from the AT6 station along NNO grid north. This is an unconfirmed
  assumption; if AT6 plans are on UTM grid north the result shifts about 3.3 m per km.
- Minna <-> WGS84 uses the 3-parameter shift (-92, -93, 122), good to roughly 1 to 3 m.
- Any change to `src/utils/geo/` or `surveyMath.js` must keep `npm test` passing.

## Gotchas on this machine

- Bash here is Git Bash on Windows. Heredocs containing backticks or quotes often fail; write a script file and run it instead.
- When the browser pane is hidden, `requestAnimationFrame` and scroll events stop, so GSAP reveals stay invisible
  and screenshots look blank. Check behaviour through the DOM, or scroll with a real scroll action first.
- After a deploy, Firebase's CDN cache is cleared. A custom domain that shows "Site Not Found" right after
  being connected is usually a cached page; a deploy fixes it.
- `files/`, `package (1).json`, `RcrNYK2L_400x400.jpg` and `image.jpg` are the owner's leftovers and originals. Do not delete them without asking.

## Open items

- The site uses the NIS logo as the company logo and favicon; the firm's own logo is still needed.
- Unconfirmed copy: "2,500+ official lodgements processed", and the sub-consultancy offer for unregistered practitioners.
- The Firebase project and the domain are registered to the developer's personal accounts, not the company.

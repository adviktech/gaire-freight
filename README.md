# Gaire Freight Line website

A static site with no runtime dependencies. It needs Node 18 or newer and nothing else.

## Open the preview

```bash
npm start
```

Then open http://localhost:4321. Use `npm run dev` to rebuild as you edit, and `PORT=5000 npm start` for another port.
Opening the HTML files directly will not work, because links start at the site root.

Add `?review` to any address, for example http://localhost:4321/contact-us?review, to outline the statements the owner should confirm.

## Structure

| Path | What it holds |
| --- | --- |
| `src/site.mjs` | Company facts, navigation, freight types. Change phone, hours or address here |
| `src/components/` | Layout, panels, buttons, footage, forms, map, trailer planner |
| `src/pages/` | One module per page: path, title, description, body |
| `src/content/articles.mjs` | Insights articles |
| `src/styles/` | `tokens.css` holds colors, type and spacing. The rest builds on it |
| `src/scripts/` | Browser modules. `hero.js` is the home page opening, `yard.js` plays the footage, `forms.js` runs all forms |
| `public/` | Fonts, footage, icon and share image, copied as they are |
| `data/states-10m.json` | State boundaries for the map: US Census Bureau data, from the us-atlas package |
| `dist/` | Build output. Do not edit |

Two places repeat a fact from `src/site.mjs`: opening hours in `src/scripts/main.js`, and the phone and email in `src/scripts/forms.js`.

## Design system

The idea is one green truck in a black and white yard: the logo's three colors, and nothing else.

- **Mark.** The existing "g" is kept and redrawn as vector: ring, half ring, corner. On the home page it is the window the footage is seen through. The corner is the arrow in every button and link.
- **Logo.** `logo()` in `src/components/ui.mjs` redraws the original `logo.png`: white "g", green corner, green GAIRE and white FREIGHT. The owner asked for it to match the old logo without its grey background, so it never changes color with the theme, and the header and footer are always black behind it. The lettering is Poppins (OFL), stored as outlines.
- **Color.** Logo green `#36b36f` with black text for actions, plus black and white. On white, green text uses the darker `#14743f`, because the logo green is too light to read there. Form errors are the one exception and stay red.
- **Type.** Barlow Condensed for headings, DM Sans for reading. Both are under the SIL Open Font License, with licenses in `public/fonts`.
- **Motion.** The mark opens on the first visit and closes as you scroll. With reduced motion on, the video is not loaded and everything is shown in place.

## Replacing the footage

Put new files in `public/media` under the same names: `yard-wide` (1920 x 1080), `yard-tall` (720 x 1280, phones) and `yard-band` (1600 x 720, driver page), each as a silent `.mp4` loop and a `.jpg` still. `yard-cab.jpg` and `yard-road.jpg` are stills only.

## Connecting the forms

The forms do not send anything. After validation they show the details with options to email, copy or edit.

To connect one, pass `endpoint: '/your/url'` to `form({...})` in its page module. `src/scripts/forms.js` then sends JSON by POST and shows sending, sent and failed states. The server must validate input again, limit spam, and send mail.

## Checks

`tests/check.mjs` covers links, layout at five widths, WCAG rules in day and night mode, all three forms, keyboard behavior and reduced motion. It needs `playwright-core` and `axe-core`, which are not installed in this project. The header of the file explains how to point it at existing copies.

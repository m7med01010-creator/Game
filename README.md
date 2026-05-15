# a little secret — for Lanya 🤍

A scrapbook love-letter website for your 4-month anniversary. Twelve pages, mobile-first, opens with a 4-digit passcode.

Live URL (after first deploy): `https://m7med01010-creator.github.io/game/`

## How to add the real photos

The site looks for these seven files in `assets/photos/`. As long as you drop them in with these exact names (jpg or png, any size — the site resizes), they show up automatically. If a file is missing the site falls back to a styled placeholder, so it works either way.

| Filename | Which photo |
|---|---|
| `01-tree.jpg` | The tree portrait — her leaning on you, golden hour. **Hero of the "favorite person" page.** |
| `02-grass.jpg` | The grass candid (sitting close, from behind). Polaroid on the "i know you" page. |
| `04-ft-plush-grey.jpg` | FaceTime, her holding the grey plushie. |
| `05-ft-plush-white.jpg` | FaceTime, her with the big white plushie. |
| `07-ft-glasses.jpg` | FaceTime, her in black glasses. |
| `08-ft-sleepy.jpg` | FaceTime, her chin on her arms, sleepy. |
| `10-rose-in-hair.jpg` | **You** with the red rose + yellow dandelion tucked into your curls. **Climax of the flower bloom page.** |

Optimize them first if you can (under ~500KB each is ideal — squoosh.app or any image tool works). The HTML uses `<img>` so any format the browser can show works.

## How to test locally

```bash
python3 -m http.server 8080
# open http://localhost:8080 in your phone's browser
```

Passcode: `1124` (her birthday, MMDD).

## How it ships

Pushing to `claude/anniversary-website-dIYyC` (or `main`) triggers `.github/workflows/pages.yml`, which deploys to GitHub Pages.

**One-time setup:** Repo → Settings → Pages → Source: **GitHub Actions**. After the first push, the workflow's "deploy" step prints the live URL.

## What's where

- `index.html` — all 12 pages as scroll-snap sections
- `styles.css` — palette, layout, animations
- `script.js` — passcode, gift box, wax seal, countdown, easter eggs
- `assets/photos/` — drop the 7 jpgs here
- `.github/workflows/pages.yml` — auto-deploy

## Quick edits you might want

- **Change the passcode:** edit `PASSCODE_HASH` in `script.js`. Generate a new hash with `echo -n "XXXX" | sha256sum`.
- **Change the countdown date:** edit `ANNIVERSARY` in `script.js`.
- **Tweak any text:** all copy is in `index.html`, in plain readable English. Search for the line you want to change and edit it.
- **Skip a page:** delete the matching `<section class="page page-...">` block from `index.html`. The site adapts.

Built with love. Press `1124` when you're ready, my baby.

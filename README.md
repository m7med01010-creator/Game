# For my fishy 🤍

A little anniversary gift for **Lanya** — a tiny browser game starring her
five cats: **Mila, Gurpa, Pamo, Mica, and Luna**.

Pure HTML / CSS / JS. No build step, no dependencies, no engine. Works on
any modern phone or desktop browser.

## How to open it

### On your computer
Just double-click `index.html`. It opens in your browser.

### On her phone (the gift way)
Host it on **GitHub Pages** so she can open a real link:

1. Push this repo to GitHub (the branch is already set up).
2. On GitHub, go to **Settings → Pages**.
3. Under "Source", choose the branch (e.g. `claude/cute-cat-game-K9S7M`
   or `main`) and folder `/ (root)`. Save.
4. Wait ~1 minute, then GitHub will give you a URL like
   `https://<your-username>.github.io/<repo>/`.
5. Send her that link 💌

## How to play

1. Tap *"begin"* on the opening card.
2. Meet each cat one at a time in the cozy room:
   - **Mila** — tap and hold to pet her.
   - **Gurpa** — drag the fish treat to her mouth.
   - **Pamo** — drag the yarn ball; she'll chase and pounce.
   - **Mica** — swipe the brush across her fur.
3. Each cat unlocks a **memory polaroid** in the little book (top-right).
4. Once you've met the first four, **Luna** unlocks — tap her gently to
   begin the anniversary celebration. 🤍

Progress is saved on her phone, so she can come back any time.

## Files

- `index.html` — markup + inline SVG of all five cats.
- `style.css` — theme, animations, mobile-first layout.
- `app.js` — game logic, scene routing, audio, particles, localStorage.

## Tweaks you might want to make

- **Date** — `app.js`, near the top: `ANNIVERSARY_START` is set to
  `Jan 20, 2026`.
- **Names / copy** — search the files for `Lanya`, `fishy`, or any memory
  text to personalize further.
- **Cat looks** — each cat is an `<symbol>` in `index.html` (search for
  `id="cat-mila"` etc). Markings, eye color, and shading can be edited
  directly in the SVG paths.

Made with love. 🤍

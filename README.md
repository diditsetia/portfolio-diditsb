# Portfolio — Didit Setia Budi

One-page personal portfolio for **Didit Setia Budi**, frontend & mobile developer.
Custom "sky & lime" theme: full-bleed sky hero with floating cards, a portrait on a
cloud, bold display type, and a lime contact panel. Light and dark mode.

Live sections: **About · Projects · Skills · Resume · Contact**.

## Stack

- Plain HTML, CSS, and vanilla JavaScript — no build step, no framework.
- Google Fonts: **Anton** (display) and **Manrope** (UI/body).
- Font Awesome (CDN) for social brand icons only; all other icons are inline SVG.

## Structure

```
index.html            Page markup + inline SVG icon sprite
css/theme.css         Design tokens, layout, components, responsive rules
js/theme.js           Theme toggle, mobile menu, active links, scroll reveal
images/undraw/        Logo, avatar and hero portrait
images/project/web/   Optimised project shots used by the page
images/project/       High-resolution originals (not loaded by the page)
tools/cutout.swift    Background remover for the hero photo (macOS 14+)
```

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Deploy: push to GitHub and enable **GitHub Pages** (branch `main`, root folder).
No further configuration needed.

## Replace the hero photo

The hero uses `images/undraw/hero-didit.webp`: a transparent cut-out of you sitting
on a cloud, already trimmed to its content (1184 × 844 px). To swap it:

1. Save the new photo as `images/undraw/hero-source.png`.
2. Remove the background with the bundled script (uses the macOS Vision framework):

   ```bash
   swift tools/cutout.swift images/undraw/hero-source.png images/undraw/hero-didit.png
   cwebp -q 90 -alpha_q 100 images/undraw/hero-didit.png -o images/undraw/hero-didit.webp
   ```

   You can also export a transparent PNG/WebP from Preview, Photoshop, or Photopea
   (keep the `.webp` filename used in `index.html`).
3. If the new file has different dimensions, update the `width` and `height`
   attributes on the `.hero-person` image in `index.html` so the layout does not
   jump while the image loads.

The photo is displayed with a max height of ~54vh on desktop and ~42vh on
tablets, so a landscape image around 1100 × 800 px works best. Because the
cut-out already includes its own cloud and wings, the page does not draw any
extra cloud or wing decoration behind it.

## Customise

- **Colors & radius** — `:root` tokens at the top of `css/theme.css` (`--lime`,
  `--teal`, `--paper`, `--text` …). Dark-mode tokens live in
  `html[data-theme="dark"]`.
- **Copy and links** — all text lives in `index.html`; the CV link is the
  Google Drive URL used by every "Get My CV" button.
- **Dark mode** — follows `prefers-color-scheme` on first visit, then remembers
  the visitor's choice in `localStorage`.

## Notes

- Project screenshots in `images/project/web/` are 1400 px JPEGs generated from
  the 6268 px originals to keep the page light (~1 MB total instead of 26 MB).
- The design no longer uses the Tooplate template, Bootstrap, jQuery, or Owl
  Carousel; those files were removed. They remain available in git history
  (`git log --diff-filter=D --name-only`) if you ever need them back.

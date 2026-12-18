# Personal Portfolio Website

A clean, minimalist personal portfolio built with plain HTML, CSS, and JavaScript—zero build tools or dependencies required.

## Files

- `index.html` — Semantic page structure and modal template
- `content.js` — All personal info, bio, skills, links, and project entries (edit this file to customize your site)
- `styles.css` — Minimalist light/dark theme styling and responsive layout
- `script.js` — Dynamic rendering, category filters, project detail modal, copy-email button, and theme toggle

## Preview Locally

You can open `index.html` directly in your browser, or run a simple local static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Customize

1. Open `content.js` and update `profile` (your name, headline, bio, email, skills, and social links).
2. Replace the sample entries in `projects` with your own work.
3. Optional: add project screenshots inside an `assets/` folder and set `image: "assets/your-image.png"` on any project. Projects without an image automatically render a clean geometric SVG cover.

## Deploy on GitHub Pages (`terencezhao.com`)

This repository is configured with a `CNAME` file for `terencezhao.com`.

1. Push this repo to `https://github.com/terencezhao/terencezhao.github.io` (on the `main` branch).
2. In GitHub → **Settings → Pages**, verify **Source** is set to `Deploy from a branch` (`main` / `/ (root)`), **Custom domain** is `terencezhao.com`, and **Enforce HTTPS** is enabled once DNS propagates.
3. In Porkbun → **Domain Management → terencezhao.com → DNS**, use **Quick DNS Config → GitHub Pages** (or add the 4 GitHub Pages `A` records + `www` `CNAME` pointing to `terencezhao.github.io`).

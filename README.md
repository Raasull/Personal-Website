# Rasul Guliyev — Personal Portfolio

A minimalist, dark-themed portfolio for sharing my background and selected SITE 1101 work. The site is built with semantic HTML, CSS, and vanilla JavaScript, with no build step or runtime dependencies.

## Live site

[https://raasull.github.io/Personal-Website/](https://raasull.github.io/Personal-Website/)

## Pages

- `index.html` — introduction and featured projects
- `about.html` — personal profile cards and a monochrome platform game
- `projects.html` — overview of the three SITE 1101 individual projects
- `project-1.html` — Project #1: Logic Gates
- `project-2.html` — Project #2: Hour of Code at School No. 157
- `project-3.html` — Project #3: Robotics with LEGO Mindstorms EV3

## Project structure

```text
.
├── index.html
├── about.html
├── projects.html
├── project-1.html
├── project-2.html
├── project-3.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── assets/
    └── images/
        ├── profile.jpg
        ├── github-white-icon.png
        ├── project-1-thumb.jpg
        ├── project-2-thumb.jpg
        └── project-3-thumb.jpg
```

The three project thumbnails are custom 16:9 illustrations for the Logic Gates, Hour of Code, and EV3 Robotics projects. The GitHub header button uses the existing white PNG logo, and the profile frame uses `assets/images/profile.jpg`.

## Run locally

From the repository root, start a local server:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Interactions

- The sticky navigation pill aligns to the current page before it becomes visible, then follows hover and keyboard focus.
- Project cards link directly to their detail pages.
- The About page's canvas platformer uses WASD, arrow, and Space controls, underside block hits, four personal profile unlocks, and a centered 4/4 warp gate with an inset entry target.
- Project cards and project detail pages show the official SITE 1101 course order: Logic Gates, Hour of Code, and Robotics.
- Project detail pages embed the three YouTube demos and include direct external watch links.
- The GitHub header action uses a fixed 40px circular button with the white logo asset.
- Scroll reveals and transitions respect reduced-motion preferences.
- Reveal targets fade in from below with staggered timing and viewport-aware loading.
- Project media frames include a subtle hover and focus-friendly border treatment.
- Shared page styling and interactions live in `css/style.css` and `js/script.js`.

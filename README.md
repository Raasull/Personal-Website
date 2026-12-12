# Rasul Guliyev — Personal Portfolio

A responsive, dark minimalist portfolio for my background and SITE 1101: Principles of Information Systems work at ADA University. It uses semantic HTML, CSS, and vanilla JavaScript, with no build step or runtime dependencies.

## Live site

[https://raasull.github.io/Personal-Website/](https://raasull.github.io/Personal-Website/)

## Pages

- `index.html` — introduction, portrait, and featured project cards
- `about.html` — personal profile cards and a canvas platform game
- `projects.html` — overview of the three SITE 1101 projects
- `project-1.html` — Project #1: Logic Gates
- `project-2.html` — Project #2: Hour of Code
- `project-3.html` — Project #3: Robotics

## Portfolio content

### Home

The hero introduces me with the heading:

> Hi, I'm Rasul.<br>
> 17, CS student,<br>
> a curious person.

The accompanying introduction is: “I'm a first-year Computer Science student at ADA University. I like experiencing new things, listening to music, and figuring out how systems work.”

### About

The About page is headed “A bit about me.” Its four unlockable profile cards cover:

- **Who I Am:** My name is Rasul. I am a 17-year-old Computer Science student. I like skiing, guitar, and editing.
- **Education & Qualifications:** I am currently studying at ADA University. Before university, I completed an IT course and earned a certificate in HTML, CSS, JavaScript, PHP, and MySQL.
- **Interests:** I am interested in making apps, creating services, and also in cybersecurity.
- **Activities:** I used to practice karate from age 7 to 14. I like learning songs on guitar by watching, and I enjoy skiing a lot.

### SITE 1101 projects

The Home and Projects pages link each card directly to its corresponding detail page:

#### Project #1: Logic Gates

I built a NOT gate (inverter) on a breadboard using Resistor-Transistor Logic (RTL) to see how one transistor inverts a digital signal. The circuit used a 9V supply, an NPN transistor, a base current-limiting resistor and push-button input, a collector pull-up resistor, and an LED at the output. With the button unpressed, the LED was on (output 1); pressing it saturated the transistor and pulled the output low (0).

#### Project #2: Hour of Code

In 2026, Team 17 helped run an Hour of AI workshop for 8th-grade students at Secondary School No. 157 in Baku. We introduced algorithms, AI, and IT pathways, then worked through Microsoft MakeCode Arcade's Bug Arena tasks on loops, angles, and variables. We shared laptops and gave students Certificates of Completion.

#### Project #3: Robotics

I programmed an autonomous LEGO Mindstorms EV3 robot to follow a black line using reflected-light readings from a color sensor. The project used on-brick calibration, a moving filter to reduce sensor noise, a PD controller, slower turns, and a line-loss recovery sweep. The changing lab light made calibration and controller tuning important.

Each detail page uses the same engineering log structure: `01 / CONTEXT`, `02 / WHAT I ACTUALLY DID`, and `03 / TAKEAWAY`. Each also includes a project demo embed and a direct YouTube link.

## Design and interactions

- The site uses a `#0a0a0a` background, subtle borders, Plus Jakarta Sans for interface and body text, and JetBrains Mono for labels and technical metadata.
- A shared sticky navbar and footer appear on every page. The animated navbar pill tracks the current page; Projects remains active on all three project detail pages.
- Project cards are keyboard accessible, link directly to their details, and use matching hover and focus treatments.
- Project thumbnails use local images with descriptive alt text and `object-fit: cover`.
- Scroll reveals and transitions respect the visitor’s reduced-motion preference.
- The About page game uses WASD, arrow keys, or the on-screen controls to move; Space, Up, or W to jump. The jump velocity is `-9.8`. Hit each of the four blocks from below to unlock its profile card. The 4/4 exit gate is centered at `(461, 182)` and opens the Projects page only after all four blocks are unlocked.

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
        ├── mainprofile-public.jpg
        ├── profile.jpg
        ├── github-white-icon.png
        ├── project-1-thumb.jpg
        ├── project-2-thumb.jpg
        └── project-3-thumb.jpg
```

The home page uses `mainprofile-public.jpg` for the portrait. The three 16:9 project thumbnails are custom illustrations. The GitHub navbar button uses the white logo asset.

## Run locally

From the repository root, start a local server:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

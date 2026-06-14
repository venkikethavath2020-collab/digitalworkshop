# The Digital Workshop

A highly immersive, storytelling-based personal website for **Venki** — Senior Software Engineer, Product Builder, and Founder.

> **Ideas Enter. Products Leave.**

Instead of a generic SaaS portfolio, the site is built as a **retro-futuristic industrial workshop** you step inside: a terminal boot sequence, a workshop door that swings open, projects displayed as live animated machines, tools hanging on a pegboard, an assembly line that turns problems into products, and a project-request form styled as a work order.

---

## ✨ Features

- **Terminal boot sequence** — types out `initializing workshop → loading tools → loading projects → workshop ready`, with a progress bar and scanlines. Plays once per session (skippable, with a safety timeout).
- **Animated workshop door** that swings open in 3D to reveal the floor.
- **Active Machines** — each project is a live, custom-animated SVG machine (spinning lens, turning gears, sweeping radar, stamping press, flowing pipes) with status LEDs and a link to the live site.
- **Tool Wall** — a pegboard of technologies; hover (or focus) a tool to see the problem it solves.
- **Assembly Line** — animated conveyor belts turning a business problem into a finished product.
- **Workshop Logbook** — case studies that open like blueprint folders (Problem / Solution / Result).
- **Testimonials** — polaroid-style work orders pinned to the wall with handwritten notes.
- **Work-order contact form** — Name, Business, Phone, Project Idea, Budget, Timeline → opens a prefilled email.
- **Atmosphere** — charcoal + warm amber + blueprint-cyan palette, blueprint grid, film grain, floating dust particles.
- **Accessible & fast** — full `prefers-reduced-motion` fallback, keyboard-focusable tools, semantic HTML, no build step, no framework, no dependencies.

---

## 🗂 Project structure

```
workshop/
├── index.html      # All sections + content
├── styles.css      # Design system + all styling
├── script.js       # Boot sequence, animations, machines, form, interactions
├── README.md       # This file
└── LICENSE         # License
```

Three files. Zero dependencies. Zero build step.

---

## 🚀 Running locally

It's a static site — open `index.html` directly, or serve the folder:

```bash
# Python
python3 -m http.server 8000

# or Node
npx serve .
```

Then visit `http://localhost:8000`.

> Tip: the boot sequence plays once per browser **session**. To watch it again, open a new tab/window or clear session storage.

---

## ☁️ Deploying

Drop the folder onto any static host — no configuration needed:

- **Cloudflare Pages** — connect the repo or upload the folder
- **Netlify** — drag-and-drop the `workshop/` folder
- **GitHub Pages** — push and enable Pages on the branch
- **Vercel** — import as a static project

---

## 🛠 Tech

Hand-written **HTML, CSS, and vanilla JavaScript**. Animations use CSS keyframes, SVG line-drawing (`stroke-dashoffset`), `offset-path` motion, and a lightweight `<canvas>` particle layer. Fonts: Oswald, JetBrains Mono, Caveat, Inter (Google Fonts).

---

## 📬 Contact

- **Email:** venkikethavath2020@gmail.com
- **Phone / WhatsApp:** +91 96400 82321

### Live machines (projects)

| Project | Live site |
|---|---|
| FrameDrops | https://framedrops.in/ |
| DocGen | http://docgen.in/ |
| Devi Catering | https://devicatering.pages.dev/ |
| Dhvani Magnet Studio | https://dhvanimagnets.netlify.app/ |
| Dhanraj Plumbing Services | https://dhanrajplumbingservices.pages.dev/ |

---

## 📄 License

See [LICENSE](./LICENSE). The code is released under the MIT License; brand name, copy, and project content belong to Venki.

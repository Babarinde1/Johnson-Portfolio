# Johnson Pedia Portfolio

Interactive AI/ML engineering portfolio for **Babarinde Johnson Omotayo (Johnson Pedia)** — showcasing language technology, retrieval systems, and computer vision work with responsive interactive visuals and an optional Supabase CMS workspace.

## Features

- **Scroll-Driven Interior Glitch Gallery (`/projects`):** Scroll-controlled card deck with clear active-card framing, CRT glitch hover effects, category/search filtering, and accessible case-study & live-site buttons.
- **Responsive Orbit Nav (`Navbar` & `/admin`):** Full-screen interactive star-chart hamburger menu across mobile and tablet viewports (`<= 1024px`) with concentric constellation arcs on portrait phones, twin-orbit layout in landscape, and a 60°-sector radial chart on tablets.
- **Liquid Lens Navbar Wordmark:** Interactive refractive lens effect over the `Johnson Pedia` navbar mark without interfering with home navigation.
- **Liquid Reveal Portrait (`/about`):** Monochrome editorial portrait that smoothly reveals full color under cursor movement or touch/tap gestures.
- **Halo Drift CTAs & Interactive Cards:** Magnetic halo-drift buttons on primary calls to action, cursor-reactive spotlight & lift transitions across cards, `FaceWarp` hero stage, `TechStackTrail`, `StackedFocusCards`, and `MoonlightLightRays` contrast bands.
- **Enhanced Contact Workspace (`/contact`):** Quick-topic subject presets, focus-reactive inputs, live message readiness meter, animated status banners, and an obsidian direct-channels panel.
- **Supabase CMS & Admin Dashboard (`/admin`):** Authenticated project CRUD, cover image & resume PDF uploads, editable site copy/skills, visitor contact inbox, and lightweight route view counts (also includes the responsive site navbar and Orbit Nav).

## Routes

- `/` — Home (Hero FaceWarp, Featured Projects, Stacked Focus Cards, Tech Stack, Skills)
- `/projects` — Interactive Interior Glitch project gallery, search & category filters
- `/projects/:slug` — Individual project case study
- `/lab` — Applied experiments & research notes
- `/about` — Story, Liquid Reveal portrait, working principles & skills
- `/resume` — Experience, education & downloadable PDF resume
- `/contact` — Interactive enquiry form & direct channels
- `/admin` — Private Supabase CMS & message inbox (`noindex`)

## Tech Stack

- **Frontend:** React, TypeScript, Vite, React Router, Tailwind CSS
- **Motion & Effects:** GSAP, Motion (`motion/react`), Lucide Icons, HTML5 Canvas & WebGL
- **Backend / CMS (Optional):** Supabase Auth, PostgREST, and Storage (falls back gracefully to static project & profile data when unconfigured)

## Run Locally

**Prerequisites:** Node.js (v18+ recommended)

1. Install dependencies:
   ```bash
   npm install
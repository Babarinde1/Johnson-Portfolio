<div align="center">

<img src="./public/og-image.png" alt="Johnson Pedia — AI/ML Engineer Portfolio Banner" width="100%" />

<br />
<br />

# Johnson Pedia — AI/ML Engineering Portfolio

**Language technology, retrieval systems, and computer vision — presented through a bespoke editorial interface and interactive WebGL/Canvas motion.**

[![React](https://img.shields.io/badge/React-19-111114?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-111114?style=flat-square&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-111114?style=flat-square&logo=vite&logoColor=646CFF)](https://vite.dev/)
[![GSAP](https://img.shields.io/badge/GSAP-Motion-111114?style=flat-square&logo=greensock&logoColor=88CE02)](https://gsap.com/)
[![Supabase](https://img.shields.io/badge/Supabase-CMS%20%26%20Auth-111114?style=flat-square&logo=supabase&logoColor=3ECF8E)](https://supabase.com/)
[![Netlify](https://img.shields.io/badge/Deploy-Netlify-111114?style=flat-square&logo=netlify&logoColor=00C7B7)](https://www.netlify.com/)

[Features](#interactive-experience) · [Routes](#site-routes) · [Local Setup](#run-locally) · [Netlify Deploy](#deploy-on-netlify)

</div>

---

## Overview

Built for **Babarinde Johnson Omotayo (Johnson Pedia)**, this portfolio blends an architectural paper-grid editorial aesthetic (`Syne`, `Plus Jakarta Sans`, `JetBrains Mono`) with responsive canvas and WebGL interactions. Projects, profile copy, skills, resume PDFs, and visitor enquiries can be managed dynamically via an optional **Supabase CMS** (`/admin`) while falling back cleanly to static data when unconfigured.

---

## Interactive Experience

| Feature | Where | Description |
| :--- | :--- | :--- |
| **FaceWarp WebGL Stage** | `/` (Home Hero) | Interactive WebGL portrait mesh with smooth cursor/touch displacement and fallback handling. |
| **Scroll-Driven Interior Glitch Gallery** | `/projects` | Scroll-controlled card deck with active-card crimson framing, CRT glitch hover states, search/category filters, and direct case-study & live-site links. |
| **Responsive Orbit Nav** | Mobile & Tablet (`Navbar`, `/admin`) | Full-screen interactive star-chart hamburger overlay adapting between concentric constellation arcs (portrait mobile), twin orbits (landscape), and a 60°-sector radial chart (tablets). |
| **Liquid Lens Wordmark** | Global Navbar | Real-time refractive lens distortion over the `Johnson Pedia` mark while preserving clean Home link navigation. |
| **Liquid Reveal Portrait** | `/about` | Monochrome editorial portrait that organically blooms into full color under pointer movement or tap/swipe gestures. |
| **Halo Drift CTAs & Card Spotlights** | Site-wide | Magnetic halo-drift buttons on key primary actions, cursor-tracking card spotlights, `StackedFocusCards`, `TechStackTrail`, and `MoonlightLightRays` obsidian contrast bands. |
| **Enhanced Contact Workspace** | `/contact` | Quick-topic enquiry presets, focus-reactive fields, live message readiness meter, animated alert feedback, and direct channels. |
| **Admin CMS & Inbox** | `/admin` | Protected Supabase workspace for project CRUD, cover image & resume PDF storage uploads, site copy/skills editing, visitor inbox, and lightweight route view counts. |

---

## Site Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Home — Hero `FaceWarp`, Featured Projects, `StackedFocusCards`, `TechStackTrail`, Skills |
| `/projects` | Scroll-driven `InteriorGlitchGallery`, search & category filtering |
| `/projects/:slug` | Full project case study with live & repository links |
| `/lab` | Applied experiments and research notes |
| `/about` | Background story, `LiquidRevealPortrait`, principles & technical skills |
| `/resume` | Experience, education & downloadable PDF resume |
| `/contact` | Interactive enquiry form & direct contact channels |
| `/admin` | Private Supabase CMS dashboard & contact inbox (`noindex`) |

---

## Tech Stack

- **Core:** React, TypeScript, Vite, React Router, Tailwind CSS
- **Graphics & Motion:** GSAP, Motion (`motion/react`), Lucide Icons, HTML5 Canvas 2D & WebGL
- **Typography:** Syne, Plus Jakarta Sans, JetBrains Mono
- **Backend (Optional):** Supabase Auth, PostgREST, and Supabase Storage

---

## Project Structure

```text
├── public/
│   ├── favicon.svg
│   └── johnson-pedia-banner.jpg
├── src/
│   ├── app/                  # Router & RootLayout shell
│   ├── components/
│   │   ├── layout/           # Navbar, Footer, ParticleField, PageTransition
│   │   ├── motion/           # Scroll Reveal wrapper
│   │   └── ui/               # OrbitNav, InteriorGlitchGallery, FaceWarp, LiquidRevealPortrait,
│   │                         # LiquidLensLogo, HaloDriftButton, TechStackTrail, MoonlightLightRays
│   ├── features/projects/    # Static fallback data & Supabase project loader hook
│   ├── lib/                  # Supabase REST client, URL sanitization, page meta & spotlight helpers
│   ├── pages/                # Home, Projects, ProjectDetail, Lab, About, Resume, Contact, Admin
│   └── styles/               # Modular editorial design tokens, layout, home, cosmic, contact & admin CSS
├── .env.example
├── index.html
├── package.json
└── vite.config.ts
```

---

## Run Locally

**Prerequisites:** Node.js `v18+` and npm (works smoothly in VS Code integrated terminal).

1. **Clone or open the repository** in VS Code (`File → Open Folder`).

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables** — copy `.env.example` to `.env` (optional; static fallback data works out of the box):
   ```env
   VITE_SUPABASE_URL=""
   VITE_SUPABASE_ANON_KEY=""
   VITE_GITHUB_URL="https://github.com/Babarinde1"
   VITE_CONTACT_EMAIL=""
   VITE_SITE_URL=""
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## Deploy on Netlify

1. Connect your GitHub repository in **Netlify → Add new site → Import an existing project**.
2. Set the build configuration:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
3. Add your `VITE_*` environment variables under **Site configuration → Environment variables**.
4. Ensure SPA routing is enabled for direct route visits (`/projects`, `/about`, `/contact`, `/admin`) using `public/_redirects`:
   ```text
   /* /index.html 200
   ```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server on `http://localhost:3000` |
| `npm run build` | Compile production assets to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type checks (`tsc --noEmit`) |

---

<div align="center">

Crafted by **Babarinde Johnson Omotayo (Johnson Pedia)**

</div>

# System Design Studio

An interactive, visual system design learning web app featuring animated isometric architecture diagrams, step-by-step lessons, incident simulators, scale blueprints, and quick-reference cheatsheets.

## Features

- **Learn Mode (`#/request-lifecycle/4`)**: Interactive multi-step lessons across 9 curriculum modules with animated isometric SVG diagrams, live latency/CPU telemetry, `WHAT CHANGED` diffs, and auto-updating `YOU'LL LEARN` checklists.
- **Practice Mode (`#/practice`)**: Interactive incident simulators (*Fix the incident*, *Spot the weak point*, *Do the math*, *Quick check*) that transform the architecture diagram and telemetry live when you choose a fix.
- **Blueprints Mode (`#/blueprints`)**: Multi-stage system architectures with an interactive scale slider (`100` -> `10M` users) and clickable diagram nodes.
- **Cheatsheets Mode (`#/cheatsheets`)**: Per-module summaries and failure-mode tables with deep-links back to exact lesson steps.
- **Utilities**: `Ctrl+K` instant search across lessons/steps/practice/blueprints, Light & Dark themes, keyboard navigation (`←`/`→`, `R` replay, `Space` pause/play), and `localStorage` progress tracking.

## Running Locally

Zero build tools or npm packages are required:

1. **Option A (PowerShell local server — recommended):**
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\serve.ps1 -Port 8080
   ```
   Then open `http://localhost:8080/#/request-lifecycle/4`.

2. **Option B (Direct file):**
   Open `index.html` directly in your browser.

## Creator & Promo Reel

- Created by **Sourav Pal** ([Portfolio](portfolio.html)) — [LinkedIn](https://www.linkedin.com/in/sourav112/) · [X (@souravCoder1)](https://x.com/souravCoder1) · [Instagram (@coding_with_pal)](https://www.instagram.com/coding_with_pal/)
- **Instagram Reel Studio:** Open [reel-studio.html](reel-studio.html) to preview and export a 28-second `1080×1920` promo Reel, with script & captions in [REEL_PROMO_KIT.md](REEL_PROMO_KIT.md).

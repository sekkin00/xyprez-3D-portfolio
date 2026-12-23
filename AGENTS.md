# AGENTS.md

Instructions for the coding agent working on this repo. Read this first, then read `PRD.md` for the full spec.

## Project
Interactive 3D portfolio website. A Blender room model (`public/models/room.glb`) is shown with Three.js. Clicking objects opens overlays (About, Projects, Skills, Certifications, Contact). Static site, deployed to GitHub Pages.

## Stack
- Vite + vanilla JavaScript (ES modules)
- Three.js, GSAP
- Plain HTML/CSS
- Do **not** add React, Tailwind, or other frameworks. Ask before adding any new dependency.

## Commands
- `npm install`: install dependencies
- `npm run dev`: start dev server
- `npm run build`: production build
- `npm run preview`: preview the build

## Folder structure
```
public/
  models/room.glb      # the 3D model (do not modify)
  resume.pdf           # placeholder resume
  images/              # placeholder images
src/
  main.js              # entry point
  scene.js             # renderer, camera, lights, loader, render loop
  controls.js          # limited-orbit camera settings
  water.js             # custom animated water material
  hotspots.js          # hotspot name -> action map (single source of truth)
  interaction.js       # raycasting, hover, click, camera glide
  overlay.js           # reusable overlay component
  content.js           # ALL text, images, links (placeholders only)
  style.css            # design tokens + styles
index.html
```

## Rules
1. **Find hotspots by name, case-insensitive** (lowercase both sides). Use the names in `PRD.md` section 4 and `src/hotspots.js`. Never rename or edit the original `.glb`. If a name is missing, `console.warn` and continue.
2. **All visible text, images, and links come from `src/content.js`.** Never hard-code content in other files.
3. **Placeholders only.** Use obviously fake content ("Your Name", "Project One", `https://example.com`). Never invent real personal info. The owner fills in `content.js` later.
4. **Keep the UI clean and minimal**, with a soft, rounded, clay-like feel and the room's colors. Define colors, radius, and shadows as CSS variables in `style.css`.
5. **Camera must never show the back of the model.** Use the limited-orbit settings in `PRD.md` section 3. No panning.
6. **Overlays must close three ways** (X, `Esc`, backdrop click) and lock page scroll while open.
7. **Hit boxes:** raycast against invisible enlarged bounding boxes, not the raw meshes.
8. **Respect `prefers-reduced-motion`.**
9. Do not use `localStorage` or any tracking/analytics.
10. External links: `target="_blank"` and `rel="noopener noreferrer"`.
11. **Water:** the Blender shader-node water does not export. Recreate it in code on the mesh named `water` (see `PRD.md` section 3). It is not a hotspot and must be excluded from raycasting.
12. Keep the dev helpers (`C` logs camera position/target, `H` toggles hit-box view). The owner uses them to tune camera views. Hide them in production builds.

## Code style
- Small, focused modules with clear names. Short comments explaining *why*.
- Prefer simple code over clever code. The owner is a student and will read and edit it.
- Don't rewrite whole files for small changes. Make targeted edits.

## Workflow
- Milestone 0 (model audit) is done. Results are in `PRD.md` section 14. Continue from milestone 1.
- Follow the milestones in `PRD.md` section 12, **in order**.
- Make a git commit after each milestone so the owner can roll back.
- After each milestone: make sure `npm run dev` runs with no console errors, give a 2-3 line summary of what changed, and **stop for review**.
- If something in the spec is unclear or conflicts with what you find, ask instead of guessing.

## Deployment
- GitHub Pages. Set the Vite `base` to the repo name.
- Add a short README with the deploy steps (a GitHub Actions workflow is fine).

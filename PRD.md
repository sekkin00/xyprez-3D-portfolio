# PRD: Interactive 3D Portfolio Website

## 1. Overview
A personal portfolio website built around a 3D cozy-room diorama made in Blender (exported as `.glb`). Visitors explore the room and click objects to open info overlays (About, Projects, Skills, Certifications, Contact, Resume). Everything is a static site, hosted free on GitHub Pages.

**Goals**
- Feel playful and interactive, but stay clean, minimal, and fast.
- Every portfolio section is reachable by clicking an object in the 3D room.
- Easy to update: all text, images, and links live in one file (`src/content.js`).

**Non-goals**
- No backend, database, login, or CMS.
- Mobile should work (tap to click), but it is not the focus.

---

## 2. Tech Stack
- **Vite** (dev server + build), vanilla JavaScript (ES modules)
- **Three.js** (scene, GLTFLoader, raycasting)
- **GSAP** (camera moves, hover animation, overlay transitions)
- Plain **HTML + CSS** for UI (no React or CSS frameworks)
- Hosting: **GitHub Pages** (static build)

---

## 3. The 3D Scene
- Load `public/models/room.optimized.glb`. Preserve the original Blender export in `source/room_full.glb` and keep its object names.
- The model is a small room diorama on an island, with a signage post outside the room (near a tree).
- **Camera: limited orbit.** The visitor can rotate a little left/right and tilt slightly, but can never see the back of the model.
  - Horizontal angle limit: about ±30° from the start view
  - Vertical angle: clamped (no looking from below or straight above)
  - Zoom: min/max distance clamped
  - Panning: disabled
  - Smooth damping on movement
- A good start view shows the whole room plus the signage post on the left.

- Base camera framing and limits on the **room**, not the full scene bounds. The `BACKGROUND` object makes the scene about 50 x 50 units wide.

### Water
- In Blender, the water is a plane (object `water`, material `WATER`) built with **shader nodes**. Shader nodes do **not** export to `.glb`, so the material must be **recreated in code**.
- **Look to recreate:** a transparent surface with thin white web-like lines (cell-edge / caustic pattern) that slowly drift. The Blender setup was: two Voronoi textures (scale about 10, Smooth F1 minus F1) -> Color Ramp with a very low threshold (about 0.045) -> mixes white emission with a transparent shader.
- **Implementation:** find the mesh named `water` after loading and replace its material with a small custom `ShaderMaterial` (or similar). Compute a Voronoi-edge pattern from the plane's two horizontal axes, and animate it by moving the pattern slowly along one axis with a time uniform. Output white lines with alpha, transparent background.
- Low quality is fine. It only needs to read clearly as water. Keep it cheap.
- Set `transparent: true` and `depthWrite: false`. Check that it looks right from every allowed camera angle.
- The water is **not** a hotspot. Exclude it from raycasting and hit boxes.
- Freeze or slow the animation when `prefers-reduced-motion` is on, and stop updating when the tab is hidden.
- The model also has `water_shadow` (material `WATER.001`) and `seabed_texture`. Inspect them during the water milestone and keep them working with the new water. The exported `water` material is opaque (black base, white emission), so it will look solid white until replaced.
- Fallback if the shader gives trouble: a small tileable line texture scrolled across the plane.

---

## 4. Hotspots (interactive objects)
Find objects in the loaded scene **by name, case-insensitive** (lowercase both sides before comparing). The names below match the exported model. Keep this table in one file: `src/hotspots.js`.

| Object name | Section | Action on click |
|---|---|---|
| `HS_monitor_right` | Project 1 | Includes `HS_monitor_right_screen` showing the first project's screenshot. Glides to **Project detail** for Project 1. |
| `HS_monitor_left` | Project 2 | Includes `HS_monitor_left_screen` showing the second project's screenshot. Glides to **Project detail** for Project 2. |
| `HS_cork_board` | Certifications | Glides to the board and enters board mode. No dialog opens on arrival. |
| `HS_cert_01` through `HS_cert_07` | Certification details | In board mode each paper opens the corresponding entry in list order. |
| `HS_book` | Skills | Opens **Skills** overlay (technical + other skills) |
| `HS_picture_frame` | About Me | Opens **About** overlay |
| `HS_printer` | Download Resume | Downloads `public/resume.pdf` (no overlay) |
| `HS_github_logo` | GitHub | Opens GitHub profile URL in a new tab |
| `HS_discord_logo` | Discord | Opens Discord profile/invite URL in a new tab |
| `HS_sign_about_button` | About | Opens the same **About** overlay as the picture frame |
| `HS_sign_projects_button` | Projects | Opens **Projects overview** overlay with all three cards. Project 3 (this website) is available only through this overview. |
| `HS_sign_contact_button` | Contact | Opens **Contact** overlay |

Notes:
- Matching is **case-insensitive**, so small capitalization differences in Blender won't break anything. If a name is missing from the model, log a clear console warning and continue.
- External links use `target="_blank"` with `rel="noopener noreferrer"`.
- The Projects overview and the single project overlays should share one reusable **project card** component.
- Each monitor and its screen share a hit box and hover movement. The screen uses an unlit sRGB texture so the frame can glow without tinting the image. In `src/screens.js`, adjust `flipX`, `flipY` or `rotate` (clockwise degrees in quarter turns) per screen. Images are centered and cropped to cover the face without stretching.

---

## 5. Interaction Behavior

**Hover (desktop)**
- Pointer cursor.
- Soft glow or outline on the hovered object.
- Small "pop" animation: slight scale up (about 1.05) with a tiny upward/forward float. Return smoothly on hover out.

**Click**
1. Save the current camera position and target, then glide toward the selected object with GSAP. Skip glides for external links and the resume download.
2. Open the overlay after arrival, except when entering board mode. Ignore room input during glides. Escape can reverse a glide before arrival.
3. Closing a room overlay restores the saved camera and orbit limits. Use instant transitions with reduced motion.

**Board mode**
- Face the cork board and lock orbit controls. Only paper hit boxes are active. Show “Click a paper to view it”, **Back** at the top left and **View all certifications (N)** at the bottom center. Reserve room for the controls when the viewport changes.
- Click or tap a paper to open just its entry. The first seven entries in `src/content.js`, read in group order, correspond to papers 01–07. Unused papers stay visible and inactive and produce a console warning.
- **View all certifications (N)** opens the grouped list. N counts every entry, including trainings and seminars. Entries after the seventh appear only in this list.
- X, Escape or a backdrop click closes a detail or list and leaves the camera on the board. With no dialog open, Escape or **Back** glides back to the saved room view.
- In development, **5** previews the full list and **H** shows the active set of boxes. **C** prints a paste-ready camera view. Exclude these and the other number shortcuts from production.

**Hit boxes**
- Raycast against invisible hit boxes generated from each hotspot's bounding box, enlarged by about 15-20% (with a minimum size). This keeps small objects (books, logos) easy to click, especially on touch.
- Do not rely on modeling extra hit meshes in Blender.
- Enlarge paper boxes by 8% without the room minimum. The nearest intersection wins. Paper hover uses a smaller pop, gentle wiggle and glow. Reduced motion removes the wiggle and softens the pop.
- Compute each box from the `HS_` node **including all its children** (e.g., `Box3.setFromObject`). The sign text meshes `ABOUT(TEXT)`, `PROJECT(TEXT)`, and `CONTACT(TEXT)` must trigger their sign's action too. If they are not children of the `HS_sign_*` nodes, map them to their sign manually.

**Tooltip / hint**
- After loading, show a small floating text near the top or bottom of the screen: *"Hover and click things in the room to explore. There's a sign outside the room, too."*
- Fades out after the first click or about 10 seconds.
- A small "?" button brings it back.

**Mobile (low priority)**
- Tap acts as click. Overlays become near full-width. Drag to rotate within the same limits.

---

## 6. Overlay (Lightbox / Dialogue Box)
One reusable overlay component. Content comes from `src/content.js`.

- Centered card over a dimmed, softly blurred backdrop.
- **Close methods:** X button, `Esc` key, clicking the backdrop.
- Locks page scroll behind it. The card body scrolls if content is long.
- Accessible basics: `role="dialog"`, `aria-modal="true"`, focus moves into the card on open and returns on close, focus stays inside while open.
- Respects `prefers-reduced-motion` (reduce or skip animations).

**Overlay types and content**
- **About:** short bio, photo (optional), a few quick facts.
- **Project detail:** All three projects share the title, summary, tech tags, scrollable gallery, **Repository** link and optional **Live demo** link. Closing any project uses the same dialog controls.
- **Projects overview:** The sign, keyboard Projects link and WebGL fallback open the same three cards. Each has a thumbnail, title, short preview, tags, **View project** button and project links.
- **Skills:** grouped list (Technical, Other) shown as tags or simple bars.
- **Certifications:** list of items (title, issuer, date, optional image). Group as Certifications, Trainings, Seminars.
- **Certification detail** shows a single entry's title, issuer, date, type, description and image. Reuse the same dialog, focus handling and close methods as the full list.
- **Contact:** email, links (GitHub, LinkedIn, Discord), and a short message.

---

## 7. Loading Screen
- Short and simple, shown while the `.glb` loads.
- Soft clay-style progress bar and the site owner's name or title (from `content.js`).
- Fades out when the model is ready.

---

## 8. Visual Design
- **Style:** minimalist, matching the 3D model's mood. Soft, rounded, slightly "clay-morphism" feel: big border radius, gentle layered shadows, soft inner highlights. Keep it subtle. Minimal matters more than the clay effect.
- **Colors:** sample from the room render. Approximate palette:
  - Muted sage/teal green (walls)
  - Warm cream (trim, desk)
  - Soft coral (bed)
  - Warm wood brown (furniture, signs)
  - Dusty light blue (pillows)
  - Dark brown/charcoal (text)
- **Typography:** one rounded, friendly sans-serif (e.g., Nunito or Poppins from Google Fonts), with a system fallback.
- No heavy gradients, no neon, no clutter. Generous spacing.
- Define colors, radius, and shadows as CSS variables in one place.

---

## 9. Content (`src/content.js`)
- Single file exporting objects for: site info, about, projects (3), skills, certifications, contact, resume path.
- **Use clearly fake placeholders** (e.g., "Your Name", "Project One", "https://example.com"). The site owner will fill in real info later.
- Placeholder images can be simple solid-color or generated images. Never invent personal details.
- Keep the projects in order. The right monitor opens Project 1 and the left opens Project 2. Project 3 is the portfolio itself and appears only in the overview. Its gallery uses WebP screenshots of the island, monitors and cork board.
- Each project has a `repository` URL and an optional `demoUrl`. Leave `demoUrl` empty to hide **Live demo** in the overview and detail view.
- Project `screenshot` and credential `image` each contain `src` (relative to `public/images/`) and `alt`. The separate project `images` array supplies the gallery.

---

## 10. Performance
- Run `npm run optimize:model` to rebuild the web model from the local, Git-ignored `source/room_full.glb`. A fresh checkout can run the site using the committed optimized GLB. Only rebuilding requires the original export.
- Keep the web model below 10 MB and 800,000 triangles. Bundle the Meshopt decoder with the app.
- Cap pixel ratio (e.g., `Math.min(devicePixelRatio, 2)`).
- Pause or lighten rendering when the tab is hidden.
- Dispose of unused resources.

---

## 11. Deployment
- Build with `npm run build`; deploy to **GitHub Pages**.
- Set the Vite `base` option to the repo name so asset paths work.
- Add a short README with the deploy steps (GitHub Actions workflow is fine).

---

## 12. Milestones
Complete in order and stop for review after each:
0. ~~Audit the model~~ **Done.** Results are in section 14. Continue from milestone 1.
1. Vite project setup, loads `room.optimized.glb`, shows the room with lights and background.
2. Limited-orbit camera (angles, zoom, damping). **Dev helper:** pressing `C` logs the current camera position and target to the console (used to tune per-hotspot camera views later).
3. Loading screen and tooltip hint.
4. Hotspot detection (by name), enlarged hit boxes, hover effects. A click only logs the hotspot name for now. **Dev helper:** pressing `H` toggles a visible hit-box debug view.
5. Reusable overlay component (all close methods, scroll lock, accessibility), tested with dummy content.
6. Camera glide to object and back. Store each hotspot's camera position and target in `src/hotspots.js`. Connect all hotspots from the table.
7. Placeholder content for every overlay; resume download; external links.
8. Water (see section 3).
9. Style pass (clay-minimal look, palette, typography).
10. Performance and mobile pass.
11. Deploy to GitHub Pages.

---

## 13. Acceptance Criteria
- All 11 room hotspots and the seven board papers in section 4 work as described, subject to available entries.
- Visitor can never view the back of the model.
- Every overlay closes via X, `Esc`, and backdrop click, and the page behind never scrolls.
- Hover feedback is visible on every hotspot.
- The water is visibly animated and is not clickable.
- No console errors; missing hotspot names produce a warning only.
- Site loads and works from the GitHub Pages URL.
- All visible text comes from `src/content.js`.

---

## 14. Model audit and optimization results

| Model | Bytes | Scene triangles | Nodes | Mesh instances |
|---|---:|---:|---:|---:|
| Blender export with modifiers, `source/room_full.glb` | 101,581,260 | 4,248,290 | 209 | 204 |
| Web model, `public/models/room.optimized.glb` | 3,031,964 | 792,466 | 212 | 204 |

- The web model is 97.0% smaller and draws 81.3% fewer triangles. All 209 original node names remain. Mesh quantization adds three unnamed child nodes. Neither file has animation clips.
- Source geometry uses 100,852,328 bytes. The three embedded images use 481,542 bytes, with 247,390 bytes of headers, metadata and padding.
- All three textures fit the 2048-pixel limit and keep their original dimensions in WebP. The seabed is 750 × 1125, the picture frame is 736 × 736 and the poster is 336 × 480.
- The optimizer checks 27 required meshes before processing and after decoding the output. It protects the 11 room hotspots, seven papers, two screens, three water-related nodes, window glass (`Cube.004`) and three sign texts from simplification. Hotspots and papers match case-insensitively. Screen names must contain `monitor_left_screen` and `monitor_right_screen` respectively.
- The seven papers and two screens are separate nodes in this export. Both screen quads have collapsed vertical UVs in the source. The app rebuilds UVs from the four corners on cloned geometry at load time. The original export stays unchanged.
- Water: node `water` (mesh `Plane.014`, material `WATER`): opaque, double-sided, black base, white emission, no texture. Related nodes: `water_shadow` (`WATER.001`) and `seabed_texture`.
- `BACKGROUND` object spans about 50 x 50 units. Scene height is about 14 units.
- Sign texts exist as separate nodes: `ABOUT(TEXT)`, `PROJECT(TEXT)`, `CONTACT(TEXT)`.

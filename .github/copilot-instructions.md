# Copilot instructions

## Project structure and architecture

- This is a static, vanilla HTML/CSS/JavaScript site with multiple independent pages and experiments; there is no application framework or build pipeline.
- `index.html` is the main experience's markup and external script entry point. `ui.js` loads `secciones.json`, builds the department cards with DOM methods, and handles navigation, panels, the classes carousel, and particles. `main.js` creates the Three.js scene and connects raycastable doors to the UI with the `department:open` event.
- Keep department IDs and names aligned across `index.html`, `ui.js`, and `main.js` (`clases`, `personal`, `jefes`, `premios`): door `userData.id` values, UI event handling, navigation buttons, and panel selectors depend on them. Edit card content in `secciones.json` and presentation or interactions in `ui.js`.
- `design.md` describes the intended gothic-digital visual system: dark backgrounds, gold accents, Cinzel-style headings, and subtle glow/hover treatments. Preserve that visual language when changing the main site.

## Dependencies and local preview

- `index.html` loads `ui.js` and `main.js` as browser ES modules. Its import map resolves Three.js from a CDN; GSAP and ScrollTrigger are loaded as global scripts. Keep these browser entry points consistent when changing imports or versions.
- Three.js textures are loaded using paths relative to the repository root (for example, `assets/textures/`). Preserve those paths when moving or adding assets.
- Serve the repository over HTTP to preview module-based pages; opening `index.html` directly with `file://` does not provide a reliable module/import-map runtime. For example: `python -m http.server 8000`, then open `http://localhost:8000/`.

## Build, test, and lint

- The project has no package manifest, build pipeline, lint scripts, or automated test runner.
- For UI changes, preview the affected page in a browser and check its console, especially for module/CDN loading, missing asset paths, and interactions that cross between the 3D scene and department panels.

## Code conventions specific to this repository

- Browser code is plain JavaScript. `main.js` and `ui.js` are ES modules loaded by `index.html`.
- Main-scene meshes that should respond to pointer interaction carry a `userData.id`; preserve that ID through scene changes and keep it mapped to a matching department section.
- Reuse shared Three.js geometry and materials for repeated scene elements, as the main scene does for door components.
- Page content and navigation labels are primarily Spanish. Keep user-facing copy and related IDs consistent with the existing page.

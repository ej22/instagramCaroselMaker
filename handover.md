# Handover Document — CarouselMaker

This document is a complete record of everything built, every problem encountered, and every fix applied during the initial build session. It is written so that a future Claude instance with no prior context can pick up exactly where things left off.

---

## 1. What the User Asked For

A self-hosted carousel/meme-maker website where the user can:
- Upload multiple images at once
- Overlay styled text on each image
- Download all images as a batch (ZIP)
- Manage brand colours and fonts on a settings page
- Run the whole thing in Docker

The stated use case is creating Instagram (1:1) and TikTok (9:16) carousels.

---

## 2. Planning Phase

Planning was done before any code was written. An Explore subagent confirmed the directory `/home/shc/caroselMaker` was completely empty. A Plan subagent then designed the full architecture. Key decisions made at that stage:

- **Konva over Fabric.js** — `react-konva` has first-class React bindings, a built-in `<Transformer>` component for drag/resize handles, bundled TypeScript types, and a `pixelRatio` export parameter for high-resolution output without DOM manipulation.
- **Zustand** over Context API — less boilerplate, supports the `persist` middleware for localStorage serialisation.
- **@fontsource packages** over Google Fonts CDN — fonts are bundled at build time, so the app works fully offline and in air-gapped self-hosted environments.
- **Offscreen Konva stage pattern** for export — only the active slide is mounted in a live Konva Stage. Non-active slides are exported by constructing a `new Konva.Stage({ container: document.createElement('div'), ... })` programmatically, rendering layers onto it, calling `toDataURL()`, then destroying it. This avoids needing all stages simultaneously in the DOM.
- **Normalised coordinates (0–1)** for text overlay positions — `x`, `y`, and `width` are stored as fractions of the canvas size, not absolute pixels. This means overlay positions survive aspect ratio switches without any recalculation in the store. The canvas resolves them to pixels at render time by multiplying by the current canvas dimensions.

---

## 3. Tech Stack Chosen

| Area | Choice | Version installed |
|------|--------|-------------------|
| Framework | React + TypeScript | 18.3.1 / 5.9.3 |
| Build | Vite | 5.4.21 |
| Package manager | **Bun** (not npm — see §5.1) | 1.3.11 |
| Canvas | konva + react-konva | 9.3.22 / 18.2.14 |
| State | Zustand | 4.5.7 |
| Routing | react-router-dom | 6.30.3 |
| Styling | Tailwind CSS | 3.4.19 |
| Fonts | @fontsource/inter, roboto, montserrat, playfair-display | 5.x |
| Export | jszip + file-saver | 3.10.1 / 2.0.5 |
| Docker server | nginx | 1.27-alpine |

---

## 4. Full List of Files Created

All files are relative to `/home/shc/caroselMaker/`.

### Config & root
| File | Purpose |
|------|---------|
| `package.json` | Dependencies and scripts |
| `index.html` | Vite HTML entry point |
| `tsconfig.json` | TypeScript project references root |
| `tsconfig.app.json` | App TypeScript config (strict, paths alias `@/*`) |
| `tsconfig.node.json` | Node/tooling TypeScript config (for vite.config.ts) |
| `vite.config.ts` | Vite config with `@/` path alias via `fileURLToPath` |
| `tailwind.config.js` | Tailwind content paths and font-family extension |
| `postcss.config.js` | PostCSS plugins (tailwindcss + autoprefixer) |
| `.gitignore` | Ignores node_modules, dist, .env |
| `Dockerfile` | Multi-stage: node:20-alpine builder → nginx:1.27-alpine server |
| `docker-compose.yml` | Exposes port 3000, restart unless-stopped |
| `nginx.conf` | Gzip, immutable cache headers, SPA `try_files` fallback |
| `.dockerignore` | Excludes node_modules, dist, .git |
| `README.md` | User-facing documentation |
| `handover.md` | This file |

### Source — `src/`
| File | Purpose |
|------|---------|
| `main.tsx` | React root, `createRoot`, imports `index.css` |
| `App.tsx` | `BrowserRouter`, three routes under `AppShell` outlet |
| `vite-env.d.ts` | `/// <reference types="vite/client" />` |
| `index.css` | @fontsource imports, Tailwind directives, scrollbar utilities |
| `types/index.ts` | `TextOverlay`, `Slide`, `BrandColor`, `BrandSettings`, `AspectRatioPreset`, `ASPECT_RATIOS`, `SYSTEM_FONTS` |
| `store/useCarouselStore.ts` | Slides + overlays state (in-memory, not persisted) |
| `store/useBrandStore.ts` | Brand settings (persisted via Zustand `persist` to localStorage) |
| `utils/uid.ts` | `crypto.randomUUID()` wrapper |
| `utils/aspectRatio.ts` | `getCanvasDimensions()`, `getExportDimensions()`, `EXPORT_WIDTH = 1080` |
| `utils/fontLoader.ts` | `ensureFontLoaded()` / `ensureAllFontsLoaded()` via `document.fonts.load()` |
| `hooks/useImageLoader.ts` | Loads a URL string into an `HTMLImageElement` via a `useEffect` |
| `hooks/useKonvaExport.ts` | `exportActiveSlide()` (uses stage ref + pixelRatio), `exportOffscreenSlide()` (offscreen Konva pattern) |
| `hooks/useZipExport.ts` | `useZipExport()` hook — iterates slides, calls export hooks, builds JSZip, triggers `saveAs` |
| `components/layout/AppShell.tsx` | Full-height flex container with `<Outlet />` |
| `components/layout/Sidebar.tsx` | Collapsible sidebar with NavLink items (Editor / Preview / Brand) |
| `components/upload/DropZone.tsx` | Drag & drop + click-to-browse file input, filters to `image/*` |
| `components/upload/ImageThumbnailStrip.tsx` | Horizontal scrollable strip of slide thumbnails with active highlight and delete button |
| `components/canvas/ImageLayer.tsx` | Renders background image onto Konva Layer with `object-fit: cover` math |
| `components/canvas/TextOverlayNode.tsx` | Konva `<Text>` node, draggable, with `onDragEnd`/`onTransformEnd` callbacks that de-normalise coordinates |
| `components/canvas/TransformerNode.tsx` | Konva `<Transformer>` that attaches to the selected node by its `id` |
| `components/canvas/CanvasStage.tsx` | Main canvas: Stage + Image + Text layers + Transformer; manages floating `<textarea>` for double-click editing; exposes `CanvasStageHandle` ref |
| `components/toolbar/AspectRatioSelector.tsx` | Segmented control for 1:1 / 9:16 toggle |
| `components/toolbar/AddTextButton.tsx` | Calls `addOverlay` with brand defaults |
| `components/toolbar/TextToolbar.tsx` | Font, size, bold/italic, alignment, colour swatches, delete button — only active when an overlay is selected |
| `components/brand/ColorPaletteEditor.tsx` | List of brand colours with colour picker + label input to add new ones |
| `components/brand/FontSelector.tsx` | Active fonts list, add from system fonts or custom name, default text settings |
| `components/brand/BrandPreview.tsx` | Live mini-preview showing colour bar, sample text, and swatches |
| `components/preview/SlideCounter.tsx` | Dot indicators (active dot wider) |
| `components/preview/CarouselSlider.tsx` | Konva Stage in read-only mode, left/right arrows, keyboard navigation |
| `components/export/ExportButton.tsx` | Triggers `useZipExport.exportAll`, shows spinner with `"Exporting N / M"` progress |
| `pages/EditorPage.tsx` | Layout: top toolbar + text toolbar + left upload panel + centre canvas |
| `pages/BrandPage.tsx` | Two-column layout: editors left, BrandPreview sticky right |
| `pages/PreviewPage.tsx` | Centred CarouselSlider or empty state with link to editor |
| `public/icon.svg` | SVG favicon (three indigo-coloured vertical rectangles) |

---

## 5. Problems Encountered and How Each Was Fixed

### 5.1 — `npm` not installed on the machine

**What happened:** The first attempt to scaffold the project used `npm create vite@latest`. This failed immediately with `Exit code 127 — npm: command not found`.

**Investigation:** Checked `$PATH` and searched common Node install locations. Found that `npm` and `node` were not available at all. However, `/home/shc/.bun/bin/bun` was on the PATH.

**Fix:** Switched the entire workflow to Bun. All subsequent installs, builds, and scripts use `bun` instead of `npm`. This applies to:
- `bun install` instead of `npm install`
- `bun run build` / `bun run dev` instead of `npm run build`
- `bun add -d <package>` instead of `npm install --save-dev`
- The `Dockerfile` was written to install Bun inside the builder stage via `npm install -g bun` (the node:20-alpine base image does have npm, so this works in the Docker build context even though it doesn't work on the host machine).

**Future note:** This machine does not have Node.js or npm. Always use `bun`.

---

### 5.2 — `bun create vite` interactive prompt was silently cancelled

**What happened:** Running `bun create vite . --template react-ts` printed `Operation cancelled` and created no files. The directory was empty. No error message explained why.

**Root cause:** `bun create vite` with an existing directory (even an empty one) prompts interactively asking whether to proceed. The non-interactive shell session cancelled the prompt automatically.

**Fix:** Abandoned the scaffold command entirely. All config files (`package.json`, `index.html`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, etc.) were written manually using the `Write` tool. This is actually more reliable because it produces exactly the configuration needed without any scaffolded boilerplate files to clean up.

---

### 5.3 — Five TypeScript compilation errors on first build attempt

Running `bun run build` (`tsc -b && vite build`) failed with five distinct errors.

#### Error 1: `isSelected` declared but never read (`TextOverlayNode.tsx`)

**Cause:** The `isSelected` prop was listed in the `Props` interface and destructured, but was never actually used inside the component (the Transformer handles selection visually, the node itself doesn't change appearance based on selection).

**Fix:** Changed `isSelected: boolean` to `isSelected?: boolean` (optional) and removed it from the destructuring. The prop was kept as optional in the interface because `CarouselSlider` passes `isSelected={false}` and removing it from the interface entirely would cause a different TS error at the call sites.

#### Error 2: `TextOverlay` imported but never used (`useKonvaExport.ts`)

**Cause:** The import `import type { Slide, TextOverlay, AspectRatioPreset }` included `TextOverlay` which was only needed when the for-loop over `slide.overlays` was typed explicitly. TypeScript's `noUnusedLocals` flag caught this.

**Fix:** Removed `TextOverlay` from the import statement. The `for...of` loop over `slide.overlays` infers the type from the `Slide` interface without needing an explicit annotation.

#### Error 3: `exportHeight` declared but never read (`useKonvaExport.ts`)

**Cause:** `const { width: exportWidth, height: exportHeight } = getExportDimensions(preset)` destructured both dimensions but only `exportWidth` was used (to compute `pixelRatio`). The height is handled implicitly by the stage's own dimensions. TypeScript's `noUnusedLocals` caught the unused `exportHeight`.

**Fix:** Changed the destructuring to `const { width: exportWidth } = getExportDimensions(preset)`.

#### Error 4: `Cannot find module './index.css'` (`main.tsx`)

**Cause:** TypeScript couldn't resolve the `import './index.css'` statement because there was no `vite-env.d.ts` file containing `/// <reference types="vite/client" />`. Without this reference, TypeScript doesn't know about Vite's CSS module declarations and treats the `.css` import as an unresolvable module.

**Fix:** Created `src/vite-env.d.ts` with just the one line `/// <reference types="vite/client" />`. This tells TypeScript to load Vite's ambient type declarations, which include support for CSS, SVG, and other asset imports.

#### Error 5: `Cannot find module 'path'` and `__dirname is not defined` (`vite.config.ts`)

**Cause:** The original `vite.config.ts` used `import path from 'path'` and `path.resolve(__dirname, './src')`. Two problems: (a) `@types/node` was not installed so TypeScript didn't know about the `path` module; (b) `__dirname` is a CommonJS global that does not exist in ESM modules — and `"type": "module"` in `package.json` means all files are ESM by default.

**Fix (two parts):**
1. Installed `@types/node` as a dev dependency: `bun add -d @types/node`
2. Added `"types": ["node"]` to `tsconfig.node.json` so TypeScript picks up the node types for the config file
3. Rewrote the alias to use the ESM-native approach:
   ```typescript
   import { fileURLToPath, URL } from 'node:url'
   // ...
   alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
   ```
   `import.meta.url` is the ESM equivalent of `__dirname` and works correctly in both Vite's development server and the production build.

---

### 5.4 — PostCSS config file cannot be TypeScript without `ts-node`

**What happened:** After fixing the TypeScript errors the build progressed further but then failed with:
```
Failed to load PostCSS config: 'ts-node' is required for the TypeScript configuration files.
```

**Root cause:** PostCSS (loaded internally by Vite during the CSS transform step) uses `postcss-load-config` to find and load the PostCSS config file. When it finds a `.ts` file, it tries to execute it via `ts-node`. Since `ts-node` is not installed (and we're not using Node.js at all on the host), this fails.

Note: This is a PostCSS limitation, not a Vite limitation. Vite itself handles `.ts` config files fine (it uses esbuild internally), but PostCSS's config loader is a separate library that requires `ts-node` specifically.

**Fix:** Renamed `postcss.config.ts` → `postcss.config.js`. The file content was identical except the `export default` syntax remained (valid ES module JS). Similarly renamed `tailwind.config.ts` → `tailwind.config.js` and removed the TypeScript-specific `import type { Config } from 'tailwindcss'` and `satisfies Config` syntax, replacing it with a JSDoc `/** @type {import('tailwindcss').Config} */` comment.

**Future note:** Config files for PostCSS and Tailwind must be `.js` (not `.ts`) on this machine. Only `vite.config.ts` can be TypeScript because Vite handles its own config loading.

---

### 5.5 — Konva Transformer could not find text nodes

**What happened:** Not a build error — this was a logic bug noticed during code review. The `TransformerNode` component uses `stage.findOne('#' + selectedId)` to find the node to attach to. Konva's `findOne('#id')` selector searches for nodes with a matching `id` prop.

**Root cause:** The `TextOverlayNode` component was rendering a `<Text>` node without passing an `id` prop. Without an `id`, `stage.findOne('#overlayId')` would always return `undefined`, meaning the Transformer would never attach to any node and drag handles would never appear.

**Fix:** Added `id={overlay.id}` to the `<Text>` Konva component in `TextOverlayNode.tsx`.

---

## 6. Architecture Decisions Worth Remembering

### Normalised coordinates
Text overlay `x`, `y`, and `width` are stored as **fractions (0–1)** of the canvas dimensions, not pixels. Example: a text at position `x: 0.1, y: 0.1` with `width: 0.8` means it starts 10% from the left edge, 10% from the top, and spans 80% of the canvas width. The canvas multiplies these by `canvasWidth` / `canvasHeight` at render time. This means:
- Changing aspect ratio (1:1 to 9:16) repositions overlays proportionally with zero store updates
- Export at 1080px uses the same normalised values regardless of the display canvas size

### Font size reference
`overlay.fontSize` is stored in pixels **as if the canvas were 1080px wide** (the export width). At display time it is scaled: `displayFontSize = (overlay.fontSize * canvasWidth) / 1080`. This means a font size of 48 always looks like "48px at export resolution" regardless of the display canvas being 400px or 560px wide.

### Offscreen export for non-active slides
The editor only mounts one Konva Stage at a time (the active slide). To export non-active slides, `exportOffscreenSlide()` in `useKonvaExport.ts`:
1. Creates a detached `<div>` and appends it to `document.body` (Konva requires a DOM container)
2. Constructs a `new Konva.Stage()` at export dimensions (1080×1080 or 1080×1920)
3. Loads the slide's image, adds Konva.Image and Konva.Text nodes
4. Calls `stage.toDataURL()`
5. Destroys the stage and removes the container from the DOM

This pattern works because Konva stages don't need to be visible to render.

### Double-click text editing
Konva's built-in text editing has poor cross-browser support. The pattern used instead:
1. User double-clicks a Konva `Text` node
2. The node's absolute position on the canvas is read
3. A `<textarea>` is absolutely positioned over the canvas at those coordinates, styled to match the Konva text (same font, size, colour, alignment, rotation transform)
4. On blur or Escape, the textarea value is committed to the store and the textarea is hidden
5. The Konva text re-renders with the updated value

This gives native browser text editing (proper cursor, selection, IME support) within the canvas.

### Export ref pattern
The `CanvasStage` component uses `forwardRef` with a custom `CanvasStageHandle` interface:
```typescript
export interface CanvasStageHandle {
  getStage: () => Konva.Stage | null
}
```
`EditorPage` holds a `stageHandleRef = useRef<CanvasStageHandle>(null)` and passes it to both `CanvasStage` (to capture) and `ExportButton` (to use). This avoids passing Konva internals through the Zustand store.

---

## 7. What Still Could Be Improved

These are items not built yet, in rough priority order:

1. **Slide reordering** — the store has a `reorderSlides(fromIndex, toIndex)` action but there is no drag-to-reorder UI in `ImageThumbnailStrip`. Would need a drag handle and pointer event handlers, or a library like `@dnd-kit/core`.

2. **Undo/redo** — no history. Adding text is permanent until deleted. Could be implemented with Zustand middleware (e.g. `zustand/middleware/temporal` from the `zundo` package).

3. **Apply overlays to all slides** — there is no "copy this text layout to all slides" button. Would be a useful feature for carousels with consistent branding.

4. **Image reordering in the thumbnail strip** — thumbnails are shown in upload order. There is no drag to reorder them, though the `reorderSlides` store action is in place.

5. **Slide duplication** — no way to duplicate a slide with its overlays intact.

6. **Bundle splitting** — the production JS bundle is ~600KB minified (mainly Konva + React). Vite warns about this. Could be fixed by lazy-loading Konva with `React.lazy` and dynamic `import()`.

7. **Mobile touch support** — the canvas editor works on touch (Konva has touch events) but the floating textarea and layout are not optimised for small screens.

8. **Background colour option** — currently only image backgrounds are supported. A solid or gradient background without an image upload would be useful.

---

## 8. How to Resume Development

```bash
cd /home/shc/caroselMaker
bun run dev          # start dev server at http://localhost:5173
bun run build        # production build to dist/
docker compose up -d --build   # deploy via Docker at http://localhost:3000
```

- Package manager: **Bun** (npm is not available on this machine)
- Do NOT rename `postcss.config.js` or `tailwind.config.js` to `.ts` — ts-node is not installed
- `vite.config.ts` can stay as TypeScript (Vite handles it via esbuild)
- When adding new text overlay props, update `types/index.ts` first, then the store, then the canvas component, then the toolbar

# CarouselMaker

A self-hosted web application for creating social media carousels. Upload multiple images, overlay styled text on each one, preview your carousel, and download all slides as a ZIP file ready for Instagram or TikTok.

---

## Features

- **Multi-image upload** — drag & drop or file picker, supports JPG, PNG, WebP
- **Canvas text editor** — drag, resize, rotate text overlays per image
- **Text styling** — font family, size, bold, italic, alignment, text colour, and text background colour
- **Text background** — add a coloured background box behind any text overlay, with brand colour swatches or custom picker
- **Brand settings** — define a colour palette and preferred fonts that persist across sessions
- **Aspect ratio presets** — 1:1 (Instagram) and 9:16 (TikTok)
- **Carousel preview** — swipe through all slides with keyboard navigation
- **Batch export** — download all slides as a ZIP at 1080px resolution; exports never include selection handles
- **Self-hosted** — runs entirely in the browser; images never leave your machine

---

## Quick Start

### Local development

Requires [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

Open [http://localhost:5173](http://localhost:5173).

> **Note:** The dev server runs over HTTP on `localhost`, which is a secure context.
> If you access the app via a LAN IP (e.g. `192.168.1.x`) over plain HTTP, use Docker instead — the app handles both contexts correctly.

### Production build

```bash
bun run build
# Output is in dist/
```

---

## Docker (recommended for self-hosting)

```bash
docker compose up -d --build
```

Access the app at [http://localhost:3000](http://localhost:3000) or via your server's LAN IP (e.g. `http://192.168.1.x:3000`).

To change the port, edit `docker-compose.yml`:

```yaml
ports:
  - "8080:80"   # change 8080 to any port you like
```

To stop:

```bash
docker compose down
```

---

## Usage Guide

### 1. Upload Images

Go to the **Editor** page. Either drag and drop images onto the left panel or click the upload area to browse. All uploaded images appear in the thumbnail strip — click any thumbnail to switch to that slide.

### 2. Add & Edit Text

- Click **Add Text** in the top toolbar to add a text overlay to the current slide.
- **Drag** the text to reposition it.
- **Drag the side handles** to resize the text box width — the text reflows cleanly at the new width without distortion.
- **Double-click** the text to edit its content inline. The Konva text layer hides while the textarea is active to prevent overlap.
- Press **Delete/Backspace** while a text layer is selected (and not in edit mode) to remove it.
- Use the **text toolbar** to change font, size, bold, italic, alignment, text colour, and text background colour.
- Brand colours appear as swatches in both the text colour and text background sections for one-click application.

### 3. Text Background Colour

In the text toolbar, the **Text BG** section lets you add a coloured background box behind the selected text overlay:

- The **✕ button** removes the background (no background).
- **Brand colour swatches** apply a brand colour as the background.
- The **+ picker** opens a custom colour picker.

Background padding is applied automatically and scales proportionally at export resolution.

### 4. Brand Settings

Go to the **Brand** page to:

- Add or remove brand colours (shown as swatches in the editor toolbar for both text colour and text background)
- Manage preferred fonts (shown in the font selector dropdown)
- Set default font, size, and colour for new text overlays

Settings are saved automatically to your browser's `localStorage` and persist across sessions.

### 5. Preview

Go to the **Preview** page to see a read-only carousel view. Use the left/right arrow buttons or the **← →** keyboard keys to navigate between slides.

### 6. Export

Click **Export ZIP** in the top toolbar of the Editor. All slides are rendered at 1080px width (1080×1080 for Instagram, 1080×1920 for TikTok) and packaged as `carousel-export.zip`. Any active selection handles are hidden during export so they do not appear in the output images.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| Build tool | Vite 5 |
| Package manager | Bun |
| Canvas editor | Konva + react-konva |
| State management | Zustand (carousel = in-memory, brand = localStorage) |
| Styling | Tailwind CSS 3 |
| Fonts | @fontsource (Inter, Roboto, Montserrat, Playfair Display) |
| Export | JSZip + file-saver |
| Server | nginx (Docker) |

---

## Project Structure

```
src/
├── types/index.ts              # Shared TypeScript types
├── store/
│   ├── useCarouselStore.ts     # Slides + overlays (in-memory)
│   └── useBrandStore.ts        # Brand settings (localStorage)
├── pages/
│   ├── EditorPage.tsx
│   ├── BrandPage.tsx
│   └── PreviewPage.tsx
├── components/
│   ├── layout/                 # AppShell, Sidebar
│   ├── upload/                 # DropZone, ImageThumbnailStrip
│   ├── canvas/                 # CanvasStage, ImageLayer, TextOverlayNode, TransformerNode
│   ├── toolbar/                # AspectRatioSelector, TextToolbar, AddTextButton
│   ├── brand/                  # ColorPaletteEditor, FontSelector, BrandPreview
│   ├── preview/                # CarouselSlider, SlideCounter
│   └── export/                 # ExportButton
├── hooks/
│   ├── useImageLoader.ts       # File → HTMLImageElement
│   ├── useKonvaExport.ts       # Stage → PNG blob (active + offscreen)
│   └── useZipExport.ts         # All blobs → JSZip → download
└── utils/
    ├── aspectRatio.ts          # Canvas/export dimension helpers
    ├── fontLoader.ts           # document.fonts.load() before export
    └── uid.ts                  # UUID generator (crypto.randomUUID with HTTP fallback)
```

---

## Notes

- Images are processed entirely client-side and never uploaded to any server.
- The carousel store is **not** persisted — refreshing the page clears your slides. This is intentional since `File` objects cannot be serialised to `localStorage`.
- Brand settings **are** persisted to `localStorage` via Zustand's `persist` middleware.
- Fonts are bundled at build time via `@fontsource` packages — no network requests to Google Fonts.
- The app works on plain HTTP (including LAN IPs) — `uid()` falls back to a `Math.random`-based UUID v4 when `crypto.randomUUID` is unavailable in non-secure contexts.

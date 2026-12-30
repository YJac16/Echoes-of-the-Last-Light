# Echoes of the Last Light — Art Slots

All 6 scene slots are now filled with the approved v2 replacement art (no watermarks). The v2 files are committed as base64 in `assets-b64/` and decoded into `public/` by `scripts/prepare-assets.mjs` (runs as `prebuild`).

| Slot | Served file | Fallback | Size | Status |
|---|---|---|---|---|
| start (also title backdrop) | `public/start.webp` | `public/start.jpg` | 1024×1024 | Filled with v2 art |
| forest | `public/forest.webp` | `public/forest.jpg` | 1024×1024 | Filled with v2 art |
| shade | `public/shade.webp` | `public/shade.jpg` | 1024×1024 | Filled with v2 art |
| village | `public/village.webp` | `public/village.jpg` | 1024×1024 | Filled with v2 art (`object-position: 50% 65%`) |
| crossroads | `public/crossroads.webp` | `public/crossroads.jpg` | 768×1344 | Filled with v2 art |
| scholar | `public/scholar.webp` | `public/scholar.jpg` | 768×1344 | Filled with v2 art |

`src/data/story.js` and the title backdrop reference the `.webp` files; the `.jpg` files keep their original names so any old `.jpg` URL still returns the clean v2 art.

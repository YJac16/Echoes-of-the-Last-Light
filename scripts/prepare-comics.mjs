/**
 * Slice and compress rebuilt comic strips for web playback.
 *
 * Source of truth: assets/comics/source/*.jpg (640 px wide, lettering baked in).
 * Output: public/comics/cs-XX/ with WebP slices and a small meta.json.
 *
 *   node scripts/prepare-comics.mjs
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const sourceDir = path.join(root, 'assets/comics/source');
const layoutDir = path.join(root, 'assets/comics/layouts');
const outDir = path.join(root, 'public/comics');

const MAX_SLICE_HEIGHT = 1600;
const WEBP_QUALITY = 78;

const COMICS = [
  { id: 'cs-01', source: '01-Opening.jpg', layout: '01-Opening.json' },
  { id: 'cs-02', source: '02-The-Path-of-Darkness.jpg', layout: '02-The-Path-of-Darkness.json' },
  { id: 'cs-03', source: '03-The-True-Balance.jpg', layout: '03-The-True-Balance.json' },
  { id: 'cs-04', source: '04-A-Light-in-the-Darkness.jpg', layout: '04-A-Light-in-the-Darkness.json' },
  { id: 'cs-05', source: '05-An-Uncertain-Future.jpg', layout: '05-An-Uncertain-Future.json' }
];

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function probeSize(imagePath) {
  const result = spawnSync('ffprobe', [
    '-v', 'error',
    '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height',
    '-of', 'csv=p=0',
    imagePath
  ], { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`ffprobe failed for ${imagePath}: ${result.stderr}`);
  }
  const [width, height] = result.stdout.trim().split(',').map(Number);
  return { width, height };
}

function transcriptFromLayout(layout) {
  const lines = [];
  for (const panel of layout.panels || []) {
    for (const item of panel.items || []) {
      const text = typeof item.text === 'string' ? item.text.trim() : '';
      if (text) lines.push(text);
    }
  }
  return lines;
}

function planSlices(height) {
  const slices = [];
  let start = 0;
  while (start < height) {
    const end = Math.min(height, start + MAX_SLICE_HEIGHT);
    slices.push({ y: start, height: end - start });
    start = end;
  }
  return slices;
}

function encodeSlice(sourcePath, destPath, y, sliceHeight) {
  const result = spawnSync('ffmpeg', [
    '-y',
    '-i', sourcePath,
    '-vf', `crop=iw:${sliceHeight}:0:${y}`,
    '-c:v', 'libwebp',
    '-preset', 'drawing',
    '-quality', String(WEBP_QUALITY),
    destPath
  ], { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`ffmpeg failed for ${destPath}: ${result.stderr}`);
  }
}

function prepareComic(comic) {
  const sourcePath = path.join(sourceDir, comic.source);
  const layoutPath = path.join(layoutDir, comic.layout);
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Missing source strip: ${sourcePath}`);
  }

  const { width, height } = probeSize(sourcePath);
  const layout = fs.existsSync(layoutPath) ? readJson(layoutPath) : { panels: [] };
  const slices = planSlices(height);

  const comicOut = path.join(outDir, comic.id);
  fs.rmSync(comicOut, { recursive: true, force: true });
  fs.mkdirSync(comicOut, { recursive: true });

  const sliceMeta = slices.map((slice, index) => {
    const file = `${String(index + 1).padStart(2, '0')}.webp`;
    encodeSlice(sourcePath, path.join(comicOut, file), slice.y, slice.height);
    return {
      file,
      width,
      height: slice.height
    };
  });

  const meta = {
    id: comic.id,
    width,
    height,
    slices: sliceMeta,
    lines: transcriptFromLayout(layout)
  };
  fs.writeFileSync(path.join(comicOut, 'meta.json'), JSON.stringify(meta));
  const bytes = sliceMeta.reduce((sum, slice) => sum + fs.statSync(path.join(comicOut, slice.file)).size, 0);
  console.log(`${comic.id}: ${width}x${height}, ${sliceMeta.length} slices, ${(bytes / 1024).toFixed(0)} KB`);
}

fs.mkdirSync(outDir, { recursive: true });
for (const comic of COMICS) {
  prepareComic(comic);
}
console.log('Prepared comic slices.');

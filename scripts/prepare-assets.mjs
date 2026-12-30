import fs from 'node:fs';
import path from 'node:path';

// v2 replacement scene art is committed as ASCII base64 (assets-b64/) and decoded into public/ before build.
const scenes = ['start', 'forest', 'shade', 'village', 'crossroads', 'scholar'];
const map = scenes.flatMap((name) => [
  ['assets-b64/' + name + '.webp.b64', 'public/' + name + '.webp'],
  ['assets-b64/' + name + '.jpg.b64', 'public/' + name + '.jpg'],
]);

for (const [src, dst] of map) {
  const srcPath = path.resolve(src);
  if (!fs.existsSync(srcPath)) continue;
  const b64 = fs.readFileSync(srcPath, 'utf8').trim();
  fs.mkdirSync(path.dirname(path.resolve(dst)), { recursive: true });
  fs.writeFileSync(path.resolve(dst), Buffer.from(b64, 'base64'));
}
console.log('Prepared v2 Echoes scene art.');

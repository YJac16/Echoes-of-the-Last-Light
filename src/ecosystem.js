/**
 * Athariq ecosystem integration: base-aware asset URLs, save migration (#import=),
 * standalone handoff banner, and shared return-to-hub bar mute toggle.
 */
import { isMuted, toggleMute, onAudioPrefsChange } from './audio.js';

const SAVE_KEY = 'echoesGameState';
const HUB_GAME_URL = 'https://www.athariqgames.com/play/echoes/';

// Scene art slots (filled with the v2 replacement art). Kept so each scene container
// still carries data-asset-slot="<scene>" for styling hooks such as the village crop.
export const SCENE_ART_SLOTS = new Set([
  'start',
  'forest',
  'shade',
  'village',
  'crossroads',
  'scholar',
]);

export function assetUrl(path) {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '/');
  const clean = path.replace(/^\/+/, '');
  return base + clean;
}

export function getAssetSlotName(path) {
  if (!path) return '';
  const file = path.split('/').pop() || '';
  const scene = file.replace(/\.(webp|jpe?g|png)$/i, '');
  return SCENE_ART_SLOTS.has(scene) ? scene : '';
}

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64) {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function importSaveFromHash() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#import=')) return false;
  const payload = hash.slice('#import='.length);
  try {
    const json = fromBase64Url(payload);
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === 'object' && typeof parsed.currentNode === 'string') {
      localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
      history.replaceState(null, '', window.location.pathname + window.location.search);
      return true;
    }
  } catch { /* ignore invalid import */ }
  history.replaceState(null, '', window.location.pathname + window.location.search);
  return false;
}

export function maybeRenderHandoffBanner() {
  const host = window.location.hostname;
  const isOldStandalone = host === 'echoes-of-the-last-light.vercel.app' && !window.location.pathname.startsWith('/play/');
  if (!isOldStandalone) return;
  let raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch { /* ignore */ }
  if (!raw) return;

  const banner = document.createElement('div');
  banner.className = 'athariq-handoff';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Move save to Athariq Games');
  const href = HUB_GAME_URL + '#import=' + toBase64Url(raw);
  banner.innerHTML = `
    <span>Playing on an older link?</span>
    <a href="${href}" class="athariq-handoff__link">Move my save to Athariq Games →</a>
    <button type="button" class="athariq-handoff__close" aria-label="Dismiss">×</button>
  `;
  banner.querySelector('.athariq-handoff__close')?.addEventListener('click', () => banner.remove());
  document.body.prepend(banner);
}

export function bindSharedBar() {
  const muteBtn = document.getElementById('athariq-mute-btn');
  if (!muteBtn) return;
  const render = (p) => {
    const muted = Boolean(p?.muted ?? isMuted());
    muteBtn.setAttribute('aria-pressed', String(muted));
    muteBtn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
    muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Audio';
  };
  onAudioPrefsChange(render);
  muteBtn.addEventListener('click', () => toggleMute());
}

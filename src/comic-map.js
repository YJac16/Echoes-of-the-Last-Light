/**
 * Comic cutscene mapping.
 *
 * Player-facing code should only receive a neutral comic id (cs-01 … cs-05).
 * Ending titles stay the lookup key because three endings share type "bad".
 */

export const OPENING_COMIC_ID = 'cs-01';

const ENDING_COMICS = {
  'The Path of Darkness': 'cs-02',
  'The True Balance': 'cs-03',
  'A Light in the Darkness': 'cs-04',
  'An Uncertain Future': 'cs-05'
};

/**
 * Opening comics play only when a new journey starts.
 * Continue, resume, and later visits to the start scene do not qualify.
 *
 * @param {{ resumed?: boolean }} [entry]
 * @returns {boolean}
 */
export function shouldPlayOpeningComic({ resumed } = {}) {
  return resumed === false;
}

/**
 * Resolve which comic, if any, should play before an ending screen.
 * The End of Light and Fading Light have no comic.
 *
 * @param {string|{ title?: string }|null|undefined} ending
 * @returns {string|null}
 */
export function resolveEndingComicId(ending) {
  const title = typeof ending === 'string' ? ending : ending?.title;
  if (!title) return null;
  return ENDING_COMICS[title] || null;
}

export function comicMetaPath(comicId) {
  return `/comics/${comicId}/meta.json`;
}

export function comicSlicePath(comicId, file) {
  return `/comics/${comicId}/${file}`;
}

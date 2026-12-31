import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => { store.set(key, String(value)); },
  removeItem: (key) => { store.delete(key); }
};

const {
  OPENING_COMIC_ID,
  resolveEndingComicId,
  shouldPlayOpeningComic
} = await import('../src/comic-map.js');
const { determineEnding, gameState, resetGameState } = await import('../src/game.js');
const { storyNodes } = await import('../src/data/story.js');

test('opening comic uses a neutral id', () => {
  assert.equal(OPENING_COMIC_ID, 'cs-01');
});

test('opening comic plays only for a new game, never for Continue or resume', () => {
  assert.equal(shouldPlayOpeningComic({ resumed: false }), true);
  assert.equal(shouldPlayOpeningComic({ resumed: true }), false);
  assert.equal(shouldPlayOpeningComic({}), false);
  assert.equal(shouldPlayOpeningComic(), false);
});

test('reachable endings map to comics by title', () => {
  assert.equal(resolveEndingComicId('The Path of Darkness'), 'cs-02');
  assert.equal(resolveEndingComicId({ title: 'The True Balance', type: 'true' }), 'cs-03');
  assert.equal(resolveEndingComicId({ title: 'A Light in the Darkness', type: 'good' }), 'cs-04');
  assert.equal(resolveEndingComicId({ title: 'An Uncertain Future', type: 'neutral' }), 'cs-05');
});

test('endings without comics stay unmapped', () => {
  assert.equal(resolveEndingComicId('The End of Light'), null);
  assert.equal(resolveEndingComicId({ title: 'Fading Light', type: 'bad' }), null);
  assert.equal(resolveEndingComicId({ type: 'bad' }), null);
  assert.equal(resolveEndingComicId(null), null);
  assert.equal(resolveEndingComicId({}), null);
});

test('live ending titles resolve through determineEnding', () => {
  resetGameState();
  gameState.health = 80;
  gameState.morality = -6;
  assert.equal(determineEnding().title, 'The Path of Darkness');
  assert.equal(resolveEndingComicId(determineEnding()), 'cs-02');

  resetGameState();
  gameState.morality = 6;
  gameState.knowledge = 6;
  gameState.flags = { found_relic: true, saved_village: true, refused_dark_power: true };
  assert.equal(determineEnding().title, 'The True Balance');
  assert.equal(resolveEndingComicId(determineEnding()), 'cs-03');

  resetGameState();
  gameState.morality = 6;
  gameState.knowledge = 6;
  gameState.flags = { saved_village: true };
  assert.equal(determineEnding().title, 'A Light in the Darkness');
  assert.equal(resolveEndingComicId(determineEnding()), 'cs-04');

  resetGameState();
  gameState.morality = 1;
  gameState.knowledge = 2;
  assert.equal(determineEnding().title, 'An Uncertain Future');
  assert.equal(resolveEndingComicId(determineEnding()), 'cs-05');

  resetGameState();
  gameState.health = 0;
  assert.equal(determineEnding().title, 'The End of Light');
  assert.equal(resolveEndingComicId(determineEnding()), null);
});

test('forest Take the artifact leads to the relic route', () => {
  const take = storyNodes.forest.choices.find((choice) => choice.text === 'Take the artifact');
  assert.ok(take);
  assert.equal(take.next, 'relic_found');
  assert.equal(take.flag, 'found_relic');
  assert.ok(storyNodes.relic_found);
  assert.equal(storyNodes.relic_found.choices[0].next, 'relic_choice');
});

test('every story choice points at an existing node', () => {
  const endingIds = new Set(['ending_evaluation', 'death_ending', 'ending']);
  for (const node of Object.values(storyNodes)) {
    for (const choice of node.choices || []) {
      const next = choice.next;
      assert.ok(
        storyNodes[next] || endingIds.has(next),
        `${node.id} -> ${next} is missing`
      );
    }
  }
});

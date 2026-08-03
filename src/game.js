import { storyNodes } from './data/story.js';

const STORAGE_KEY = 'echoesGameState';
const SAVE_VERSION = 1;

/** Ending node ids that may not exist as full story nodes. */
const ENDING_NODE_IDS = new Set(['ending_evaluation', 'death_ending', 'ending']);

// Global game state
export const gameState = {
  morality: 0,      // -10 to +10
  knowledge: 0,     // 0 to 10
  health: 100,      // 0 = death
  flags: {},        // key decisions
  currentNode: 'start'
};

/** Only persist after a successful load or after the player has made progress. */
let canPersist = false;

function createDefaultState() {
  return {
    morality: 0,
    knowledge: 0,
    health: 100,
    flags: {},
    currentNode: 'start'
  };
}

function isValidNodeId(nodeId) {
  return Boolean(nodeId) && (Boolean(storyNodes[nodeId]) || ENDING_NODE_IDS.has(nodeId));
}

function clampState(state) {
  state.morality = Math.max(-10, Math.min(10, Number(state.morality) || 0));
  state.knowledge = Math.max(0, Math.min(10, Number(state.knowledge) || 0));
  state.health = Math.max(0, Math.min(100, Number(state.health) || 0));
  state.flags = state.flags && typeof state.flags === 'object' ? { ...state.flags } : {};

  if (!isValidNodeId(state.currentNode)) {
    state.currentNode = 'start';
  }

  return state;
}

function applyState(next) {
  const clamped = clampState({ ...next });
  gameState.morality = clamped.morality;
  gameState.knowledge = clamped.knowledge;
  gameState.health = clamped.health;
  gameState.flags = clamped.flags;
  gameState.currentNode = clamped.currentNode;
}

function isFreshStart(state) {
  return (
    state.currentNode === 'start' &&
    (!state.flags || Object.keys(state.flags).length === 0) &&
    (state.morality || 0) === 0 &&
    (state.knowledge || 0) === 0 &&
    (state.health ?? 100) === 100
  );
}

/** True when saved progress exists and is not still on a fresh start. */
export function hasSavedProgress() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return false;

  try {
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== 'object') return false;
    if (!isValidNodeId(parsed.currentNode)) return false;
    return !isFreshStart(parsed);
  } catch {
    return false;
  }
}

// Load game state from localStorage
export function loadGameState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    canPersist = true;
    return false;
  }

  try {
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== 'object') {
      canPersist = true;
      return false;
    }

    applyState({
      morality: parsed.morality,
      knowledge: parsed.knowledge,
      health: parsed.health,
      flags: parsed.flags,
      currentNode: parsed.currentNode
    });

    // Death with leftover health edge case: force death ending
    if (gameState.health <= 0 && !isEndingNode(gameState.currentNode)) {
      gameState.currentNode = 'death_ending';
    }

    canPersist = true;
    saveGameState();
    return true;
  } catch (e) {
    console.error('Failed to load game state:', e);
    // Do NOT enable persist — avoids overwriting a good save with defaults
    canPersist = false;
    return false;
  }
}

// Save game state to localStorage
export function saveGameState() {
  if (!canPersist) return;

  try {
    const payload = {
      v: SAVE_VERSION,
      morality: gameState.morality,
      knowledge: gameState.knowledge,
      health: gameState.health,
      flags: { ...gameState.flags },
      currentNode: gameState.currentNode,
      savedAt: Date.now()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.error('Failed to save game state:', e);
  }
}

/** Persist whenever the tab is backgrounded or unloaded (covers pull-to-refresh). */
export function bindPersistenceLifecycle() {
  const persist = () => {
    if (canPersist) saveGameState();
  };
  window.addEventListener('pagehide', persist);
  window.addEventListener('beforeunload', persist);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') persist();
  });
}

// Reset game state
export function resetGameState() {
  applyState(createDefaultState());
  canPersist = true;
  localStorage.removeItem(STORAGE_KEY);
}

// Apply effects from a choice
function applyEffects(effects) {
  if (effects.morality !== undefined) {
    gameState.morality = Math.max(-10, Math.min(10, gameState.morality + effects.morality));
  }
  if (effects.knowledge !== undefined) {
    gameState.knowledge = Math.max(0, Math.min(10, gameState.knowledge + effects.knowledge));
  }
  if (effects.health !== undefined) {
    gameState.health = Math.max(0, Math.min(100, gameState.health + effects.health));
  }
}

// Set a flag or multiple flags
function setFlag(flag) {
  if (Array.isArray(flag)) {
    flag.forEach(f => {
      if (f) gameState.flags[f] = true;
    });
  } else if (flag) {
    gameState.flags[flag] = true;
  }
}

// Handle choice selection
export function makeChoice(choice) {
  canPersist = true;

  if (choice.effects) {
    applyEffects(choice.effects);
  }

  if (choice.flag) {
    setFlag(choice.flag);
  }
  if (choice.flags) {
    setFlag(choice.flags);
  }

  if (choice.next) {
    gameState.currentNode = choice.next;
  }

  // Death overrides next node — save after final node is set
  if (gameState.health <= 0) {
    gameState.currentNode = 'death_ending';
  }

  saveGameState();
  return gameState.currentNode;
}

// Get current story node
export function getCurrentNode() {
  if (ENDING_NODE_IDS.has(gameState.currentNode) && !storyNodes[gameState.currentNode]) {
    // Synthetic stub so render paths that expect a node don't crash
    return {
      id: gameState.currentNode,
      image: '/ending_neutral.jpg',
      text: '',
      choices: []
    };
  }
  return storyNodes[gameState.currentNode] || storyNodes.start;
}

// Determine ending based on game state
export function determineEnding() {
  if (gameState.health <= 0) {
    return {
      type: 'bad',
      title: 'The End of Light',
      image: '/ending_bad.jpg',
      text: 'Darkness has consumed you. Your journey ends in shadow, and the world falls into eternal night. The echoes of your choices fade into nothingness.'
    };
  }

  if (gameState.morality <= -5) {
    return {
      type: 'bad',
      title: 'The Path of Darkness',
      image: '/ending_bad.jpg',
      text: 'Your choices have led you down a dark path. You have become what you sought to fight against. The world trembles under your shadow, and light becomes a distant memory.'
    };
  }

  const hasRelic = gameState.flags.found_relic || false;
  const savedVillage = gameState.flags.saved_village || false;
  const refusedPower = gameState.flags.refused_dark_power || false;
  const highMorality = gameState.morality >= 5;
  const highKnowledge = gameState.knowledge >= 5;

  if (highMorality && highKnowledge && hasRelic && savedVillage && refusedPower) {
    return {
      type: 'true',
      title: 'The True Balance',
      image: '/ending_true.jpg',
      text: 'You have walked the path of true balance. Through knowledge, morality, and the courage to refuse easy power, you have restored the light. The village thrives, the darkness recedes, and your choices echo through eternity as a beacon of hope. This is the true ending—the one where balance is restored not through power, but through wisdom and compassion.'
    };
  }

  if (highMorality && highKnowledge && (savedVillage || hasRelic)) {
    return {
      type: 'good',
      title: 'A Light in the Darkness',
      image: '/ending_neutral.jpg',
      text: 'You have brought light back to this land. Though the path was not perfect, your choices have made a difference. The village is saved, and hope returns. The echoes of your journey will inspire others to walk the path of balance.'
    };
  }

  if (gameState.health > 0 && gameState.morality > -5) {
    return {
      type: 'neutral',
      title: 'An Uncertain Future',
      image: '/ending_neutral.jpg',
      text: 'You have survived your journey, but the true path remains unclear. The village\'s fate hangs in the balance, and darkness still looms. Perhaps another seeker will find the way, or perhaps your choices have set events in motion that will only reveal themselves in time.'
    };
  }

  return {
    type: 'bad',
    title: 'Fading Light',
    image: '/ending_bad.jpg',
    text: 'The light fades, and darkness creeps ever closer. Your choices have led to an uncertain future, where hope is but a flickering candle in an endless night.'
  };
}

// Check if current node is an ending
export function isEndingNode(nodeId) {
  return ENDING_NODE_IDS.has(nodeId);
}

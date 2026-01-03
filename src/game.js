import { storyNodes } from './data/story.js';

// Global game state
export const gameState = {
  morality: 0,      // -10 to +10
  knowledge: 0,     // 0 to 10
  health: 100,      // 0 = death
  flags: {},        // key decisions
  currentNode: "start"
};

// Load game state from localStorage
export function loadGameState() {
  const saved = localStorage.getItem('echoesGameState');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      Object.assign(gameState, parsed);
      return true;
    } catch (e) {
      console.error('Failed to load game state:', e);
    }
  }
  return false;
}

// Save game state to localStorage
export function saveGameState() {
  try {
    localStorage.setItem('echoesGameState', JSON.stringify(gameState));
  } catch (e) {
    console.error('Failed to save game state:', e);
  }
}

// Reset game state
export function resetGameState() {
  gameState.morality = 0;
  gameState.knowledge = 0;
  gameState.health = 100;
  gameState.flags = {};
  gameState.currentNode = "start";
  localStorage.removeItem('echoesGameState');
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
  // Apply effects
  if (choice.effects) {
    applyEffects(choice.effects);
  }
  
  // Set flag(s)
  if (choice.flag) {
    setFlag(choice.flag);
  }
  if (choice.flags) {
    setFlag(choice.flags);
  }
  
  // Navigate to next node
  if (choice.next) {
    gameState.currentNode = choice.next;
  }
  
  // Save state
  saveGameState();
  
  // Check for death
  if (gameState.health <= 0) {
    gameState.currentNode = "death_ending";
    return;
  }
  
  // Render new scene
  return gameState.currentNode;
}

// Get current story node
export function getCurrentNode() {
  return storyNodes[gameState.currentNode] || storyNodes.start;
}

// Determine ending based on game state
export function determineEnding() {
  // Death ending
  if (gameState.health <= 0) {
    return {
      type: "bad",
      title: "The End of Light",
      image: "/ending_bad.jpg",
      text: "Darkness has consumed you. Your journey ends in shadow, and the world falls into eternal night. The echoes of your choices fade into nothingness."
    };
  }
  
  // Bad ending: Low morality
  if (gameState.morality <= -5) {
    return {
      type: "bad",
      title: "The Path of Darkness",
      image: "/ending_bad.jpg",
      text: "Your choices have led you down a dark path. You have become what you sought to fight against. The world trembles under your shadow, and light becomes a distant memory."
    };
  }
  
  // TRUE ENDING: Requires specific conditions
  const hasRelic = gameState.flags.found_relic || false;
  const savedVillage = gameState.flags.saved_village || false;
  const refusedPower = gameState.flags.refused_dark_power || false;
  const highMorality = gameState.morality >= 5;
  const highKnowledge = gameState.knowledge >= 5;
  
  if (highMorality && highKnowledge && hasRelic && savedVillage && refusedPower) {
    return {
      type: "true",
      title: "The True Balance",
      image: "/ending_true.jpg",
      text: "You have walked the path of true balance. Through knowledge, morality, and the courage to refuse easy power, you have restored the light. The village thrives, the darkness recedes, and your choices echo through eternity as a beacon of hope. This is the true ending—the one where balance is restored not through power, but through wisdom and compassion."
    };
  }
  
  // Good ending: High morality and knowledge, but missing some flags
  if (highMorality && highKnowledge && (savedVillage || hasRelic)) {
    return {
      type: "good",
      title: "A Light in the Darkness",
      image: "/ending_neutral.jpg",
      text: "You have brought light back to this land. Though the path was not perfect, your choices have made a difference. The village is saved, and hope returns. The echoes of your journey will inspire others to walk the path of balance."
    };
  }
  
  // Neutral ending: Survived but didn't meet requirements
  if (gameState.health > 0 && gameState.morality > -5) {
    return {
      type: "neutral",
      title: "An Uncertain Future",
      image: "/ending_neutral.jpg",
      text: "You have survived your journey, but the true path remains unclear. The village's fate hangs in the balance, and darkness still looms. Perhaps another seeker will find the way, or perhaps your choices have set events in motion that will only reveal themselves in time."
    };
  }
  
  // Fallback bad ending
  return {
    type: "bad",
    title: "Fading Light",
    image: "/ending_bad.jpg",
    text: "The light fades, and darkness creeps ever closer. Your choices have led to an uncertain future, where hope is but a flickering candle in an endless night."
  };
}

// Check if current node is an ending
export function isEndingNode(nodeId) {
  return nodeId === "ending_evaluation" || nodeId === "death_ending" || nodeId === "ending";
}


import { 
  gameState, 
  loadGameState, 
  resetGameState, 
  makeChoice, 
  getCurrentNode, 
  determineEnding, 
  isEndingNode 
} from './game.js';

// DOM elements
const gameContent = document.getElementById('game-content');

// Initialize game
function init() {
  // Try to load saved state
  const hasSavedState = loadGameState();
  
  // Render initial scene
  renderScene();
}

// Render the current scene
function renderScene() {
  const node = getCurrentNode();
  
  // Check if we're at an ending
  if (isEndingNode(gameState.currentNode) || node.id === "ending_evaluation") {
    renderEnding();
    return;
  }
  
  // Render normal scene
  renderNode(node);
}

// Render a story node
function renderNode(node) {
  // Fade out
  gameContent.style.opacity = '0';
  
  setTimeout(() => {
    gameContent.innerHTML = `
      <div class="scene-image-container">
        <img src="${node.image}" alt="Scene" class="scene-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'800\' height=\'400\'%3E%3Crect fill=\'%231a1a2e\' width=\'800\' height=\'400\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' fill=\'%23fff\' font-size=\'24\'%3E${encodeURIComponent(node.id)}%3C/text%3E%3C/svg%3E'">
      </div>
      <div class="story-text">
        ${node.text}
      </div>
      <div class="choices-container">
        ${node.choices.map((choice, index) => `
          <button class="choice-button" data-choice-index="${index}">
            ${choice.text}
          </button>
        `).join('')}
      </div>
      <div class="stats-container">
        <div class="stat">Morality: <span class="stat-value">${gameState.morality}</span></div>
        <div class="stat">Knowledge: <span class="stat-value">${gameState.knowledge}</span></div>
        <div class="stat">Health: <span class="stat-value">${gameState.health}</span></div>
      </div>
    `;
    
    // Attach event listeners
    attachChoiceListeners(node);
    
    // Fade in
    setTimeout(() => {
      gameContent.style.opacity = '1';
    }, 50);
  }, 300);
}

// Attach event listeners to choice buttons
function attachChoiceListeners(node) {
  const buttons = document.querySelectorAll('.choice-button');
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      const choice = node.choices[index];
      makeChoice(choice);
      
      // Small delay for button press animation
      setTimeout(() => {
        renderScene();
      }, 200);
    });
    
    // Touch support
    button.addEventListener('touchend', (e) => {
      e.preventDefault();
      button.click();
    });
  });
}

// Render ending screen
function renderEnding() {
  const ending = determineEnding();
  
  // Fade out
  gameContent.style.opacity = '0';
  
  setTimeout(() => {
    gameContent.innerHTML = `
      <div class="ending-container">
        <div class="scene-image-container">
          <img src="${ending.image}" alt="Ending" class="scene-image ending-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'800\' height=\'400\'%3E%3Crect fill=\'%231a1a2e\' width=\'800\' height=\'400\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' fill=\'%23fff\' font-size=\'24\'%3EEnding%3C/text%3E%3C/svg%3E'">
        </div>
        <div class="ending-title ending-${ending.type}">
          ${ending.title}
        </div>
        <div class="ending-text">
          ${ending.text}
        </div>
        <div class="ending-stats">
          <div class="stat">Final Morality: <span class="stat-value">${gameState.morality}</span></div>
          <div class="stat">Final Knowledge: <span class="stat-value">${gameState.knowledge}</span></div>
          <div class="stat">Final Health: <span class="stat-value">${gameState.health}</span></div>
        </div>
        <button class="restart-button" id="restart-btn">
          Begin Anew
        </button>
      </div>
    `;
    
    // Attach restart listener
    const restartBtn = document.getElementById('restart-btn');
    restartBtn.addEventListener('click', () => {
      resetGameState();
      renderScene();
    });
    
    restartBtn.addEventListener('touchend', (e) => {
      e.preventDefault();
      restartBtn.click();
    });
    
    // Fade in
    setTimeout(() => {
      gameContent.style.opacity = '1';
    }, 50);
  }, 300);
}

// Start the game when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}


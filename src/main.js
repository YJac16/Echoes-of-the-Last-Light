import {
  gameState,
  loadGameState,
  resetGameState,
  makeChoice,
  getCurrentNode,
  determineEnding,
  isEndingNode,
  hasSavedProgress,
  saveGameState,
  bindPersistenceLifecycle
} from './game.js';

const gameContent = document.getElementById('game-content');
let choiceLocked = false;

function init() {
  bindPersistenceLifecycle();
  preventPullToRefresh();

  // Always restore progress on refresh / pull-to-refresh — never wipe mid-run
  if (hasSavedProgress()) {
    loadGameState();
    renderScene();
    showResumeHint();
  } else {
    loadGameState(); // still load if anything valid remains
    renderScene();
  }
}

/** Block mobile browser pull-to-refresh while keeping scroll inside the game. */
function preventPullToRefresh() {
  document.documentElement.style.overscrollBehavior = 'none';
  document.body.style.overscrollBehavior = 'none';

  let startY = 0;

  document.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) startY = e.touches[0].clientY;
    },
    { passive: true }
  );

  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length !== 1) return;

      const scrollRoot = document.querySelector('.game-container');
      if (!scrollRoot) return;

      const deltaY = e.touches[0].clientY - startY;
      const atTop = scrollRoot.scrollTop <= 0;
      const atBottom =
        scrollRoot.scrollTop + scrollRoot.clientHeight >= scrollRoot.scrollHeight - 1;

      // Prevent overscroll bounce that triggers pull-to-refresh / reload
      if ((atTop && deltaY > 0) || (atBottom && deltaY < 0)) {
        e.preventDefault();
      }
    },
    { passive: false }
  );
}

function showResumeHint() {
  const existing = document.getElementById('resume-hint');
  if (existing) existing.remove();

  const hint = document.createElement('div');
  hint.id = 'resume-hint';
  hint.className = 'resume-hint';
  hint.setAttribute('role', 'status');
  hint.innerHTML = `
    <span>Progress restored</span>
    <button type="button" class="hint-restart" id="hint-restart">New game</button>
  `;
  document.querySelector('.game-header')?.appendChild(hint);

  document.getElementById('hint-restart')?.addEventListener('click', () => {
    if (confirm('Start a new game? Your saved progress will be lost.')) {
      resetGameState();
      hint.remove();
      renderScene();
    }
  });

  // Auto-hide the restored banner after a few seconds
  setTimeout(() => {
    hint.classList.add('resume-hint--fade');
    setTimeout(() => hint.remove(), 400);
  }, 4000);
}

function renderScene() {
  choiceLocked = false;
  const node = getCurrentNode();

  if (isEndingNode(gameState.currentNode) || node.id === 'ending_evaluation') {
    renderEnding();
    return;
  }

  renderNode(node);
}

function renderNode(node) {
  gameContent.style.opacity = '0';

  setTimeout(() => {
    gameContent.innerHTML = `
      <div class="scene-image-container">
        <img src="${node.image}" alt="Scene" class="scene-image" decoding="async" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'800\\' height=\\'400\\'%3E%3Crect fill=\\'%231a1a2e\\' width=\\'800\\' height=\\'400\\'/%3E%3Ctext x=\\'50%25\\' y=\\'50%25\\' text-anchor=\\'middle\\' fill=\\'%23fff\\' font-size=\\'24\\'%3E${encodeURIComponent(node.id)}%3C/text%3E%3C/svg%3E'">
      </div>
      <div class="story-text">
        ${node.text}
      </div>
      <div class="choices-container">
        ${node.choices.map((choice, index) => `
          <button type="button" class="choice-button" data-choice-index="${index}">
            ${choice.text}
          </button>
        `).join('')}
      </div>
      <div class="stats-container" aria-live="polite">
        <div class="stat">Morality: <span class="stat-value">${gameState.morality}</span></div>
        <div class="stat">Knowledge: <span class="stat-value">${gameState.knowledge}</span></div>
        <div class="stat">Health: <span class="stat-value">${gameState.health}</span></div>
      </div>
    `;

    attachChoiceListeners(node);

    setTimeout(() => {
      gameContent.style.opacity = '1';
    }, 50);
  }, 200);
}

function attachChoiceListeners(node) {
  const buttons = document.querySelectorAll('.choice-button');
  buttons.forEach((button, index) => {
    // Prefer pointer events; click is the fallback. choiceLocked stops double-fires.
    const onSelect = (e) => {
      if (e.type === 'pointerup' && e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      handleChoice(node, index, button);
    };

    button.addEventListener('pointerup', onSelect);
    button.addEventListener('click', onSelect);
  });
}

function handleChoice(node, index, button) {
  if (choiceLocked) return;
  choiceLocked = true;

  button.classList.add('choice-button--pressed');
  const choice = node.choices[index];
  makeChoice(choice);

  setTimeout(() => {
    renderScene();
  }, 180);
}

function renderEnding() {
  const ending = determineEnding();
  saveGameState();

  gameContent.style.opacity = '0';

  setTimeout(() => {
    gameContent.innerHTML = `
      <div class="ending-container">
        <div class="scene-image-container">
          <img src="${ending.image}" alt="Ending" class="scene-image ending-image" decoding="async" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'800\\' height=\\'400\\'%3E%3Crect fill=\\'%231a1a2e\\' width=\\'800\\' height=\\'400\\'/%3E%3Ctext x=\\'50%25\\' y=\\'50%25\\' text-anchor=\\'middle\\' fill=\\'%23fff\\' font-size=\\'24\\'%3EEnding%3C/text%3E%3C/svg%3E'">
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
        <button type="button" class="restart-button" id="restart-btn">
          Begin Anew
        </button>
      </div>
    `;

    const restartBtn = document.getElementById('restart-btn');
    const onRestart = (e) => {
      e.preventDefault();
      if (choiceLocked) return;
      choiceLocked = true;
      resetGameState();
      renderScene();
    };
    restartBtn.addEventListener('pointerup', onRestart);
    restartBtn.addEventListener('click', onRestart);

    setTimeout(() => {
      gameContent.style.opacity = '1';
    }, 50);
  }, 200);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

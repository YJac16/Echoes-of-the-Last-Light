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

const app = document.getElementById('app');
const titleScreen = document.getElementById('title-screen');
const gameShell = document.getElementById('game-shell');
const gameContent = document.getElementById('game-content');
const btnBegin = document.getElementById('btn-begin');
const btnContinue = document.getElementById('btn-continue');
const resumeHost = document.getElementById('resume-host');

let choiceLocked = false;
let screen = 'title'; // 'title' | 'playing'

function init() {
  bindPersistenceLifecycle();
  preventPullToRefresh();
  bindTitleActions();
  bindRestartControl();

  // Restore save into memory, but always land on the title screen first
  loadGameState();
  showTitleScreen();
}

function bindTitleActions() {
  btnBegin?.addEventListener('click', () => {
    // Starting fresh from title always discards in-progress save
    resetGameState();
    enterGame({ resumed: false });
  });

  btnContinue?.addEventListener('click', () => {
    enterGame({ resumed: true });
  });
}

function isFreshInMemory() {
  return (
    gameState.currentNode === 'start' &&
    Object.keys(gameState.flags || {}).length === 0 &&
    gameState.morality === 0 &&
    gameState.knowledge === 0 &&
    gameState.health === 100
  );
}

function showTitleScreen() {
  screen = 'title';
  app?.classList.add('is-title');
  app?.classList.remove('is-playing');
  titleScreen.hidden = false;
  gameShell.hidden = true;

  const canContinue = hasSavedProgress() || !isFreshInMemory();
  if (btnContinue) {
    btnContinue.hidden = !canContinue;
  }
  if (btnBegin) {
    btnBegin.textContent = canContinue ? 'New Journey' : 'Begin Journey';
  }

  // Replay entrance motion
  titleScreen.classList.remove('title-screen--ready');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      titleScreen.classList.add('title-screen--ready');
    });
  });
}

function enterGame({ resumed }) {
  screen = 'playing';
  app?.classList.remove('is-title');
  app?.classList.add('is-playing');
  titleScreen.hidden = true;
  gameShell.hidden = false;
  choiceLocked = false;

  renderScene();

  if (resumed) {
    showResumeHint();
  }
}

function bindRestartControl() {
  const btn = document.getElementById('header-restart');
  if (!btn) return;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    requestNewGame(btn);
  });
}

function updateStatsBar() {
  const morality = document.getElementById('stat-morality');
  const knowledge = document.getElementById('stat-knowledge');
  const health = document.getElementById('stat-health');
  if (morality) morality.textContent = String(gameState.morality);
  if (knowledge) knowledge.textContent = String(gameState.knowledge);
  if (health) health.textContent = String(gameState.health);
}

function requestNewGame(btn) {
  if (btn.dataset.confirming === '1') {
    btn.dataset.confirming = '0';
    btn.textContent = 'New game';
    btn.classList.remove('header-restart--confirm');
    resetGameState();
    resumeHost.replaceChildren();
    choiceLocked = false;
    showTitleScreen();
    return;
  }

  btn.dataset.confirming = '1';
  btn.textContent = 'Tap again';
  btn.classList.add('header-restart--confirm');

  window.clearTimeout(requestNewGame._timer);
  requestNewGame._timer = window.setTimeout(() => {
    btn.dataset.confirming = '0';
    btn.textContent = 'New game';
    btn.classList.remove('header-restart--confirm');
  }, 3000);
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
      if (e.target.closest('button, a, input, textarea, select')) return;
      if (screen !== 'playing') return;

      const scrollRoot = document.querySelector('.game-container');
      if (!scrollRoot) return;

      const deltaY = e.touches[0].clientY - startY;
      const atTop = scrollRoot.scrollTop <= 0;
      const atBottom =
        scrollRoot.scrollTop + scrollRoot.clientHeight >= scrollRoot.scrollHeight - 1;

      if ((atTop && deltaY > 0) || (atBottom && deltaY < 0)) {
        e.preventDefault();
      }
    },
    { passive: false }
  );
}

function showResumeHint() {
  resumeHost.replaceChildren();

  const hint = document.createElement('div');
  hint.id = 'resume-hint';
  hint.className = 'resume-hint';
  hint.setAttribute('role', 'status');
  hint.textContent = 'Progress restored';
  resumeHost.appendChild(hint);

  setTimeout(() => {
    hint.classList.add('resume-hint--fade');
    setTimeout(() => hint.remove(), 400);
  }, 3500);
}

function renderScene() {
  updateStatsBar();
  const node = getCurrentNode();

  if (isEndingNode(gameState.currentNode) || node.id === 'ending_evaluation') {
    renderEnding();
    return;
  }

  renderNode(node);
}

function renderNode(node) {
  gameContent.style.opacity = '0';

  gameContent.querySelectorAll('button').forEach((btn) => {
    btn.disabled = true;
  });

  setTimeout(() => {
    gameContent.innerHTML = `
      <div class="scene-image-container">
        <img src="${node.image}" alt="Scene" class="scene-image" decoding="async" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'800\\' height=\\'400\\'%3E%3Crect fill=\\'%231a1a2e\\' width=\\'800\\' height=\\'400\\'/%3E%3Ctext x=\\'50%25\\' y=\\'50%25\\' text-anchor=\\'middle\\' fill=\\'%23fff\\' font-size=\\'24\\'%3E${encodeURIComponent(node.id)}%3C/text%3E%3C/svg%3E'">
      </div>
      <div class="story-panel">
        <div class="story-text">
          ${node.text}
        </div>
        <div class="choices-container">
          ${(node.choices || []).map((choice, index) => `
            <button type="button" class="choice-button" data-choice-index="${index}">
              ${choice.text}
            </button>
          `).join('')}
        </div>
      </div>
    `;

    attachChoiceListeners(node);
    choiceLocked = false;

    setTimeout(() => {
      gameContent.style.opacity = '1';
    }, 50);
  }, 200);
}

function attachChoiceListeners(node) {
  const buttons = document.querySelectorAll('.choice-button');
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      handleChoice(node, index, button);
    });
  });
}

function handleChoice(node, index, button) {
  if (choiceLocked) return;
  choiceLocked = true;

  button.classList.add('choice-button--pressed');
  gameContent.querySelectorAll('.choice-button').forEach((btn) => {
    btn.disabled = true;
  });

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
  gameContent.querySelectorAll('button').forEach((btn) => {
    btn.disabled = true;
  });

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
        <button type="button" class="restart-button" id="restart-btn">
          Return to Title
        </button>
      </div>
    `;

    const restartBtn = document.getElementById('restart-btn');
    restartBtn.addEventListener('click', () => {
      if (choiceLocked) return;
      choiceLocked = true;
      resetGameState();
      showTitleScreen();
    });

    choiceLocked = false;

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

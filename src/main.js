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
import { bindAudioGestureUnlock, playChoiceSfx, unlockAudio } from './audio.js';
import {
  assetUrl,
  getAssetSlotName,
  importSaveFromHash,
  maybeRenderHandoffBanner,
  bindSharedBar
} from './ecosystem.js';
import {
  OPENING_COMIC_ID,
  resolveEndingComicId,
  shouldPlayOpeningComic
} from './comic-map.js';
import {
  abortComicPlayback,
  hideComicCover,
  isComicOpen,
  playComic,
  showComicCover
} from './comics.js';

const app = document.getElementById('app');
const titleScreen = document.getElementById('title-screen');
const gameShell = document.getElementById('game-shell');
const gameContent = document.getElementById('game-content');
const btnBegin = document.getElementById('btn-begin');
const btnContinue = document.getElementById('btn-continue');
const resumeHost = document.getElementById('resume-host');
const overwriteModal = document.getElementById('overwrite-modal');
const overwriteCancel = document.getElementById('overwrite-cancel');
const overwriteConfirm = document.getElementById('overwrite-confirm');

let choiceLocked = false;
let screen = 'title'; // 'title' | 'playing'
let comicSequenceActive = false;
let pendingEndingComic = false;
let renderEpoch = 0;

/** Desktop play scrolls the page; leftover offset hid the top nav after some comics. */
function resetPlayScroll() {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  const gameContainer = document.querySelector('.game-container');
  if (gameContainer) gameContainer.scrollTop = 0;
}

function init() {
  document.documentElement.style.setProperty('--title-backdrop-url', `url('${assetUrl('/start.webp')}')`);
  const imported = importSaveFromHash();
  bindPersistenceLifecycle();
  bindAudioGestureUnlock();
  bindSharedBar();
  maybeRenderHandoffBanner();
  preventPullToRefresh();
  bindTitleActions();
  bindOverwriteModal();
  bindRestartControl();

  // Restore save into memory, but always land on the title screen first
  loadGameState();
  showTitleScreen();
  if (imported) {
    showResumeHint('Save imported to Athariq Games');
  }
}

function openOverwriteModal() {
  if (!overwriteModal) return;
  overwriteModal.hidden = false;
  overwriteCancel?.focus();
}

function closeOverwriteModal() {
  if (!overwriteModal) return;
  overwriteModal.hidden = true;
}

function bindOverwriteModal() {
  overwriteCancel?.addEventListener('click', closeOverwriteModal);
  overwriteConfirm?.addEventListener('click', () => {
    closeOverwriteModal();
    unlockAudio();
    playChoiceSfx();
    resetGameState();
    enterGame({ resumed: false });
  });
  overwriteModal?.addEventListener('click', (e) => {
    if (e.target === overwriteModal) closeOverwriteModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overwriteModal && !overwriteModal.hidden) {
      closeOverwriteModal();
    }
  });
}

function bindTitleActions() {
  btnBegin?.addEventListener('click', () => {
    unlockAudio();
    if (hasSavedProgress()) {
      openOverwriteModal();
      return;
    }
    playChoiceSfx();
    resetGameState();
    enterGame({ resumed: false });
  });

  btnContinue?.addEventListener('click', () => {
    unlockAudio();
    playChoiceSfx();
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
  abortComicPlayback();
  pendingEndingComic = false;
  comicSequenceActive = false;
  resetPlayScroll();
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

  titleScreen.classList.remove('title-screen--ready');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      titleScreen.classList.add('title-screen--ready');
    });
  });
}

async function enterGame({ resumed }) {
  screen = 'playing';
  app?.classList.remove('is-title');
  app?.classList.add('is-playing');
  titleScreen.hidden = true;
  gameShell.hidden = false;
  choiceLocked = false;
  pendingEndingComic = false;
  resetPlayScroll();

  const playOpening = shouldPlayOpeningComic({ resumed });
  if (playOpening) {
    showComicCover();
  }

  renderScene();

  if (resumed) {
    showResumeHint('Progress restored');
  }

  if (playOpening) {
    comicSequenceActive = true;
    try {
      await playComic(OPENING_COMIC_ID);
    } finally {
      comicSequenceActive = false;
      hideComicCover();
      resetPlayScroll();
    }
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
    playChoiceSfx();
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
      if (isComicOpen() || e.target.closest('#comic-overlay')) return;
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

function showResumeHint(message = 'Progress restored') {
  if (!resumeHost) return;
  resumeHost.replaceChildren();

  const hint = document.createElement('div');
  hint.id = 'resume-hint';
  hint.className = 'resume-hint';
  hint.setAttribute('role', 'status');
  hint.textContent = message;
  resumeHost.appendChild(hint);

  setTimeout(() => {
    hint.classList.add('resume-hint--fade');
    setTimeout(() => hint.remove(), 400);
  }, 3500);
}

function renderScene() {
  resetPlayScroll();
  updateStatsBar();
  const node = getCurrentNode();

  if (isEndingNode(gameState.currentNode) || node.id === 'ending_evaluation') {
    renderEnding();
    return;
  }

  renderNode(node);
}

function renderNode(node) {
  const epoch = ++renderEpoch;
  gameContent.style.opacity = '0';

  gameContent.querySelectorAll('button').forEach((btn) => {
    btn.disabled = true;
  });

  const imgSrc = assetUrl(node.image);
  const slot = getAssetSlotName(node.image);
  const slotAttr = slot ? ` data-asset-slot="${slot}"` : '';

  setTimeout(() => {
    if (epoch !== renderEpoch) return;
    gameContent.innerHTML = `
      <div class="scene-image-container"${slotAttr}>
        <img src="${imgSrc}" alt="Scene" class="scene-image" loading="lazy" decoding="async" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'800\' height=\'400\'%3E%3Crect fill=\'%231a1a2e\' width=\'800\' height=\'400\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' fill=\'%23fff\' font-size=\'24\'%3E${encodeURIComponent(node.id)}%3C/text%3E%3C/svg%3E'">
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
      if (epoch !== renderEpoch) return;
      gameContent.style.opacity = '1';
      resetPlayScroll();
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

function reachedEndingNode() {
  return isEndingNode(gameState.currentNode) || gameState.currentNode === 'ending_evaluation';
}

function handleChoice(node, index, button) {
  if (choiceLocked || comicSequenceActive || isComicOpen()) return;
  choiceLocked = true;

  playChoiceSfx();
  button.classList.add('choice-button--pressed');
  gameContent.querySelectorAll('.choice-button').forEach((btn) => {
    btn.disabled = true;
  });

  const choice = node.choices[index];
  makeChoice(choice);

  if (reachedEndingNode()) {
    pendingEndingComic = true;
    if (resolveEndingComicId(determineEnding())) {
      showComicCover();
    }
  }

  setTimeout(() => {
    renderScene();
  }, 180);
}

function drawEnding(ending, epoch) {
  resetPlayScroll();
  gameContent.style.opacity = '0';
  gameContent.querySelectorAll('button').forEach((btn) => {
    btn.disabled = true;
  });

  const imgSrc = assetUrl(ending.image);

  setTimeout(() => {
    if (epoch !== renderEpoch) return;
    gameContent.innerHTML = `
      <div class="ending-container">
        <div class="scene-image-container">
          <img src="${imgSrc}" alt="Ending" class="scene-image ending-image" loading="lazy" decoding="async" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'800\' height=\'400\'%3E%3Crect fill=\'%231a1a2e\' width=\'800\' height=\'400\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' fill=\'%23fff\' font-size=\'24\'%3EEnding%3C/text%3E%3C/svg%3E'">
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
      playChoiceSfx();
      resetGameState();
      showTitleScreen();
    });

    choiceLocked = false;

    setTimeout(() => {
      if (epoch !== renderEpoch) return;
      gameContent.style.opacity = '1';
      resetPlayScroll();
    }, 50);
  }, 200);
}

async function renderEnding() {
  const epoch = ++renderEpoch;
  const ending = determineEnding();
  saveGameState();

  const shouldPlayComic = pendingEndingComic;
  pendingEndingComic = false;
  const comicId = shouldPlayComic ? resolveEndingComicId(ending) : null;

  if (comicId) {
    comicSequenceActive = true;
    showComicCover();
    let endingDrawn = false;
    try {
      await playComic(comicId, {
        beforeClose: () => {
          if (epoch !== renderEpoch) return;
          drawEnding(ending, epoch);
          endingDrawn = true;
        }
      });
    } finally {
      comicSequenceActive = false;
      resetPlayScroll();
    }
    if (epoch !== renderEpoch) return;
    if (!endingDrawn) {
      hideComicCover();
      drawEnding(ending, epoch);
    }
    resetPlayScroll();
    return;
  }

  hideComicCover();
  drawEnding(ending, epoch);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

import { audio } from './audio.js';
import { bindInput } from './input.js';
import { createKilns, evaluateKilnWinLose, updateKilns } from './kiln.js';
import { LEVELS } from './levels.js';
import { updateParticles } from './particles.js';
import { createPlayer, updatePlayer } from './player.js';
import {
  checkSameChargeRailCollision,
  createPyrometerNetwork,
  updatePyrometer,
} from './pyrometer.js';
import { renderScene } from './renderer.js';
import { createInitialState, showToast } from './state.js';
import { createWindState, updateWind } from './wind.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const state = createInitialState();

const btnLevel1 = document.getElementById('btn-level-1');
const btnLevel2 = document.getElementById('btn-level-2');
const btnPause = document.getElementById('btn-pause');
const btnRestart = document.getElementById('btn-restart');
const btnMute = document.getElementById('btn-mute');

function syncToolbar() {
  btnLevel1.classList.toggle('active', state.levelIndex === 0);
  btnLevel2.classList.toggle('active', state.levelIndex === 1);
  btnPause.textContent = state.status === 'paused' ? 'Resume [P]' : 'Pause [P]';
  btnMute.textContent = state.muted ? 'Sound: Off [M]' : 'Sound: On [M]';
}

function loadLevel(index) {
  const safeIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  const level = LEVELS[safeIndex];
  const network = createPyrometerNetwork(level);

  state.levelIndex = safeIndex;
  state.levelId = level.id;
  state.levelTitle = level.title;
  state.status = 'playing';
  state.loseReason = '';
  state.elapsed = 0;
  state.shakeTime = 0;
  state.shakeIntensity = 0;
  state.flashAlpha = 0;
  state.particles = [];
  state.draggingNodeId = null;

  state.player = createPlayer(level.playerSpawn);
  state.platforms = level.platforms.map((p) => ({ ...p }));
  state.pillars = level.pillars.map((p) => ({ ...p }));
  state.rails = network.rails;
  state.slots = network.slots;
  state.nodes = network.nodes;
  state.selectedNodeId = state.nodes[0]?.id || null;
  state.kilns = createKilns(level);
  state.wind = createWindState(level);

  showToast(state, level.subtitle, 3.0);
  syncToolbar();
}

function update(dt) {
  if (state.toastTimer > 0) {
    state.toastTimer = Math.max(0, state.toastTimer - dt);
  }
  if (state.shakeTime > 0) {
    state.shakeTime = Math.max(0, state.shakeTime - dt);
    if (state.shakeTime === 0) state.shakeIntensity = 0;
  }
  if (state.flashAlpha > 0) {
    state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.6);
  }

  updateParticles(state, dt);

  if (state.status !== 'playing') return;

  state.elapsed += dt;
  updateWind(state, dt);
  updatePlayer(state, dt);
  updatePyrometer(state, dt);
  checkSameChargeRailCollision(state);
  updateKilns(state, dt);
  evaluateKilnWinLose(state);
}

function togglePause() {
  if (state.status === 'playing') state.status = 'paused';
  else if (state.status === 'paused') state.status = 'playing';
  syncToolbar();
}

function toggleMute() {
  state.muted = !state.muted;
  audio.setMuted(state.muted);
  syncToolbar();
}

function restartLevel() {
  loadLevel(state.levelIndex);
}

btnLevel1.addEventListener('click', () => loadLevel(0));
btnLevel2.addEventListener('click', () => loadLevel(1));
btnPause.addEventListener('click', togglePause);
btnRestart.addEventListener('click', restartLevel);
btnMute.addEventListener('click', toggleMute);

bindInput(canvas, state, {
  restart: restartLevel,
  togglePause,
  toggleMute,
  loadLevel,
});

loadLevel(0);

let lastTs = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;
  update(dt);
  renderScene(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

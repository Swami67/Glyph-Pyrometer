import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { queuePlayerJump } from './player.js';
import {
  cycleNodeFilament,
  getNearestReachableNode,
  isPlayerNearNode,
  moveNodeToSlot,
  shiftNodeHorizontally,
  transferNodeBetweenRails,
} from './pyrometer.js';
import { showToast } from './state.js';

function getActiveNode(state) {
  return (
    getNearestReachableNode(state) ||
    state.nodes.find((n) => n.id === state.selectedNodeId) ||
    state.nodes[0] ||
    null
  );
}

export function bindInput(canvas, state, callbacks) {
  const onKeyDown = (e) => {
    const code = e.code;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(code)) {
      e.preventDefault();
    }

    if (code === 'KeyR') {
      callbacks.restart();
      return;
    }
    if (code === 'KeyP') {
      callbacks.togglePause();
      return;
    }
    if (code === 'KeyM') {
      callbacks.toggleMute();
      return;
    }
    if (code === 'Enter' && state.status === 'won' && state.levelId === 1) {
      callbacks.loadLevel(1);
      return;
    }

    if (state.status !== 'playing') return;

    if (code === 'ArrowLeft' || code === 'KeyA') state.keys.left = true;
    if (code === 'ArrowRight' || code === 'KeyD') state.keys.right = true;
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
      if (!state.keys.jumpHeld) queuePlayerJump(state.player);
      state.keys.jumpHeld = true;
    }

    if (code === 'Tab') {
      e.preventDefault();
      const idx = state.nodes.findIndex((n) => n.id === state.selectedNodeId);
      const next = state.nodes[(idx + 1) % state.nodes.length];
      if (next) state.selectedNodeId = next.id;
    }

    if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(code)) {
      const idx = Number(code.replace('Digit', '')) - 1;
      if (state.nodes[idx]) state.selectedNodeId = state.nodes[idx].id;
    }

    if (code === 'KeyE') {
      const node = getActiveNode(state);
      if (node && isPlayerNearNode(state.player, node)) {
        state.selectedNodeId = node.id;
        cycleNodeFilament(state, node.id);
      } else {
        showToast(state, 'Step near a node to etch [E], or click it!', 1.4);
      }
    }

    if (code === 'KeyQ') {
      const node = getActiveNode(state);
      if (node && isPlayerNearNode(state.player, node)) {
        state.selectedNodeId = node.id;
        transferNodeBetweenRails(state, node.id);
      } else {
        showToast(state, 'Step near a node to shift rails [Q], or drag it!', 1.4);
      }
    }

    if (code === 'KeyZ' || code === 'KeyX') {
      const node = getActiveNode(state);
      if (node && isPlayerNearNode(state.player, node)) {
        state.selectedNodeId = node.id;
        shiftNodeHorizontally(state, node.id, code === 'KeyZ' ? -1 : 1);
      } else {
        showToast(state, 'Step near a node to slide [Z/X], or drag it!', 1.4);
      }
    }
  };

  const onKeyUp = (e) => {
    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA') state.keys.left = false;
    if (code === 'ArrowRight' || code === 'KeyD') state.keys.right = false;
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') state.keys.jumpHeld = false;
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
}

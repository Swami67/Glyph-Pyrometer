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

  const toCanvasCoords = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  };

  let dragStart = null;
  let dragMoved = false;

  canvas.addEventListener('pointerdown', (e) => {
    if (state.status === 'lost') {
      callbacks.restart();
      return;
    }
    if (state.status === 'won') {
      if (state.levelId === 1) callbacks.loadLevel(1);
      else callbacks.restart();
      return;
    }
    if (state.status !== 'playing') return;

    const pt = toCanvasCoords(e);
    const hitNode = state.nodes.find((n) => Math.hypot(pt.x - n.x, pt.y - n.y) <= 28);
    if (hitNode) {
      state.selectedNodeId = hitNode.id;
      state.draggingNodeId = hitNode.id;
      state.dragPointer = pt;
      dragStart = pt;
      dragMoved = false;
      return;
    }

    const hitSlot = state.slots.find((s) => Math.hypot(pt.x - s.x, pt.y - s.y) <= 24);
    if (hitSlot && state.selectedNodeId) {
      moveNodeToSlot(state, state.selectedNodeId, hitSlot.id);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const pt = toCanvasCoords(e);
    state.dragPointer = pt;
    const hoverSlot = state.slots.find((s) => Math.hypot(pt.x - s.x, pt.y - s.y) <= 24);
    state.hoveredSlotId = hoverSlot ? hoverSlot.id : null;
    const hoverNode = state.nodes.find((n) => Math.hypot(pt.x - n.x, pt.y - n.y) <= 28);
    state.hoveredNodeId = hoverNode ? hoverNode.id : null;

    if (state.draggingNodeId && dragStart) {
      if (Math.hypot(pt.x - dragStart.x, pt.y - dragStart.y) > 10) {
        dragMoved = true;
      }
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!state.draggingNodeId) return;
    const pt = toCanvasCoords(e);
    const nodeId = state.draggingNodeId;
    state.draggingNodeId = null;

    if (dragMoved) {
      const targetSlot = state.slots.find((s) => Math.hypot(pt.x - s.x, pt.y - s.y) <= 38);
      if (targetSlot) {
        moveNodeToSlot(state, nodeId, targetSlot.id);
      }
    } else {
      cycleNodeFilament(state, nodeId);
    }
    dragStart = null;
    dragMoved = false;
  });
}

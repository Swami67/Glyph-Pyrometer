import { CHARGES, FILAMENTS, FILAMENT_ORDER, PHYSICS } from './config.js';
import { audio } from './audio.js';
import { spawnBurst } from './particles.js';
import { showToast, triggerFlash, triggerShake } from './state.js';

export function createPyrometerNetwork(level) {
  const rails = level.rails.map((r) => ({ ...r, slotIds: [...r.slotIds], overloadFlash: 0 }));
  const slots = level.slots.map((s) => ({ ...s, neighbors: [...s.neighbors] }));
  const slotMap = new Map(slots.map((s) => [s.id, s]));

  const nodes = level.nodes.map((n) => {
    const slot = slotMap.get(n.slotId);
    return {
      ...n,
      railId: slot.railId,
      x: slot.x,
      y: slot.y,
      targetX: slot.x,
      targetY: slot.y,
      erodedTimer: 0,
      pulse: 0,
    };
  });

  return { rails, slots, nodes };
}

export function getSlotById(state, slotId) {
  return state.slots.find((s) => s.id === slotId) || null;
}

export function getRailById(state, railId) {
  return state.rails.find((r) => r.id === railId) || null;
}

export function getNodeAtSlot(state, slotId) {
  return state.nodes.find((n) => n.slotId === slotId) || null;
}

export function isPlayerNearNode(player, node) {
  const px = player.x + player.w * 0.5;
  const py = player.y + player.h * 0.5;
  return Math.hypot(px - node.x, py - node.y) <= PHYSICS.interactRange;
}

export function getNearestReachableNode(state) {
  let best = null;
  let bestDist = Infinity;
  const px = state.player.x + state.player.w * 0.5;
  const py = state.player.y + state.player.h * 0.5;
  for (const node of state.nodes) {
    const d = Math.hypot(px - node.x, py - node.y);
    if (d <= PHYSICS.interactRange && d < bestDist) {
      best = node;
      bestDist = d;
    }
  }
  return best;
}

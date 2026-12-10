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

export function cycleNodeFilament(state, nodeId) {
  const node = state.nodes.find((n) => n.id === nodeId);
  if (!node) return false;

  const idx = FILAMENT_ORDER.indexOf(node.filament);
  const nextIdx = (idx + 1) % FILAMENT_ORDER.length;
  node.filament = FILAMENT_ORDER[nextIdx];
  node.erodedTimer = 0;
  node.pulse = 0.35;
  state.player.etchPulse = 0.25;

  const fil = FILAMENTS[node.filament];
  spawnBurst(state, node.x, node.y, fil.color, 14, 145, 0.45);
  audio.playEtch(nextIdx);
  showToast(state, `${node.label} etched to ${fil.label}`, 1.2);
  return true;
}

export function drawFilamentGlyph(ctx, glyph, x, y, radius, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.translate(x, y);

  if (glyph === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(radius * 0.8, 0);
    ctx.lineTo(0, radius);
    ctx.lineTo(-radius * 0.8, 0);
    ctx.closePath();
    ctx.stroke();
  } else if (glyph === 'crescent') {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.85, -Math.PI * 0.75, Math.PI * 0.75, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(radius * 0.2, 0, radius * 0.45, -Math.PI * 0.6, Math.PI * 0.6, false);
    ctx.stroke();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = Math.cos(a) * radius * 0.85;
      const py = Math.sin(a) * radius * 0.85;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}
